"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

interface ReadAloudButtonProps {
  text: string;
  label?: string;
}

const emptySubscribe = () => () => {};

export function ReadAloudButton({
  text,
  label = "Read aloud",
}: ReadAloudButtonProps) {
  const supported = useSyncExternalStore(
    emptySubscribe,
    () => typeof window !== "undefined" && "speechSynthesis" in window,
    () => false
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!supported || !text.trim()) {
    return null;
  }

  const toggle = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex items-center gap-2 rounded-md border border-stone bg-card px-4 py-2.5 text-base font-semibold text-neel hover:bg-neel-soft cursor-pointer"
    >
      {speaking ? (
        <>
          <VolumeX className="w-5 h-5" aria-hidden="true" />
          <span>Stop reading</span>
        </>
      ) : (
        <>
          <Volume2 className="w-5 h-5" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
