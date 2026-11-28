"use client";

import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  encodeAudioBlobToWav,
  isGeminiAcceptedAudioMime,
  normalizeAudioMime,
} from "@/lib/audio-wav";
import type { VoiceTier } from "@/lib/types";

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResult;
  };
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((ev: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
}

interface VoiceInputProps {
  transcribeAvailable: boolean;
  label?: string;
  onAppendTranscript: (text: string) => void;
  onInterimText?: (interim: string) => void;
  onTierDetected?: (tier: VoiceTier) => void;
}

const MAX_SECONDS = 90;
const emptySubscribe = () => () => {};

function detectVoiceTier(transcribeAvailable: boolean): VoiceTier {
  if (typeof window === "undefined") return "V4";
  const hasMedia =
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== "undefined";

  const SpeechRec =
    (
      window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      }
    ).SpeechRecognition ||
    (
      window as unknown as {
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      }
    ).webkitSpeechRecognition;

  if (transcribeAvailable && hasMedia) return "V2";
  if (SpeechRec) return "V3";
  return "V4";
}

export function VoiceInput({
  transcribeAvailable,
  label = "Record update",
  onAppendTranscript,
  onInterimText,
  onTierDetected,
}: VoiceInputProps) {
  const tier = useSyncExternalStore(
    emptySubscribe,
    () => detectVoiceTier(transcribeAvailable),
    () => "V4" as VoiceTier
  );
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const speechRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    onTierDetected?.(tier);
  }, [tier, onTierDetected]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      speechRef.current?.stop();
    };
  }, []);

  if (tier === "V4") {
    // Never show a mic that does not work
    return null;
  }

  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (tier === "V2" && mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (tier === "V3" && speechRef.current) {
      speechRef.current.stop();
    }
    setRecording(false);
  };

  const startV2Recording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const rawMime = recorder.mimeType || "audio/webm";
        let blob = new Blob(chunksRef.current, { type: rawMime });

        setTranscribing(true);
        try {
          if (!isGeminiAcceptedAudioMime(rawMime)) {
            blob = await encodeAudioBlobToWav(blob);
          }
          const cleanMime = normalizeAudioMime(blob.type || "audio/wav");
          const ext = cleanMime.split("/")[1] || "wav";
          const form = new FormData();
          form.append("audio", blob, `recording.${ext}`);

          const res = await fetch("/api/transcribe", {
            method: "POST",
            body: form,
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || "Transcription failed.");
          } else if (data.transcript) {
            onAppendTranscript(data.transcript);
          }
        } catch {
          setError("Could not transcribe audio. Please type or use Wispr Flow.");
        } finally {
          setTranscribing(false);
        }
      };

      recorder.start();
      setRecording(true);
      setSeconds(0);

      timerRef.current = window.setInterval(() => {
        setSeconds((prev) => {
          if (prev + 1 >= MAX_SECONDS) {
            stopRecording();
            return MAX_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setError(
          "Microphone permission was denied. Allow mic access in browser settings or use Wispr Flow / typing."
        );
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setError(
          "No microphone was found on this device. Use Wispr Flow or type directly."
        );
      } else {
        setError("Unable to access microphone. Please type or use Wispr Flow.");
      }
    }
  };

  const startV3Recognition = () => {
    setError(null);
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError("Speech recognition is unavailable in this browser.");
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = true;
    speechRef.current = recognition;

    recognition.onresult = (event) => {
      let interim = "";
      let finalChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalChunk += res[0].transcript + " ";
        } else {
          interim += res[0].transcript;
        }
      }
      onInterimText?.(interim);
      if (finalChunk.trim()) {
        onAppendTranscript(finalChunk.trim());
      }
    };

    recognition.onerror = (ev) => {
      if (ev.error === "not-allowed") {
        setError("Microphone permission was denied.");
      } else {
        setError("Browser speech recognition stopped.");
      }
      setRecording(false);
      onInterimText?.("");
    };

    recognition.onend = () => {
      setRecording(false);
      onInterimText?.("");
    };

    recognition.start();
    setRecording(true);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {!recording ? (
          <button
            type="button"
            disabled={transcribing}
            onClick={tier === "V2" ? startV2Recording : startV3Recognition}
            className="inline-flex items-center gap-2 rounded-md border-2 border-neel bg-card px-4 py-3 text-[18px] font-semibold text-neel transition-colors hover:bg-neel-soft cursor-pointer disabled:opacity-50"
          >
            <Mic className="w-5 h-5" aria-hidden="true" />
            <span>
              {transcribing
                ? "Transcribing..."
                : tier === "V2"
                  ? label
                  : "Dictate (browser mic)"}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 rounded-md border-2 border-sindoor bg-sindoor px-4 py-3 text-[18px] font-semibold text-card cursor-pointer"
          >
            <Square className="w-5 h-5" aria-hidden="true" />
            <span>
              Stop {tier === "V2" ? `(${formatTimer(seconds)} / 01:30)` : ""}
            </span>
          </button>
        )}
        <span className="text-sm font-medium text-mist">
          {tier === "V2"
            ? "In-app mic (90s max, verbatim audio)"
            : "Browser speech (en-IN)"}
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-sindoor bg-sindoor-soft px-3 py-2 text-base font-medium text-sindoor-text"
        >
          {error}
        </p>
      )}
    </div>
  );
}
