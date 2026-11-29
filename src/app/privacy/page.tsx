import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocumentShell, type LegalSectionItem } from "@/components/LegalDocumentShell";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Privacy Policy — ${BRAND.name}`,
  description:
    "How Carey handles account credentials, browser-local family care updates, optional voice transcription, AI parsing, and caregiver privacy choices.",
};

const SECTIONS: LegalSectionItem[] = [
  { id: "scope-operator", title: "Scope & Operator Information" },
  { id: "data-you-provide", title: "Information You Provide Directly" },
  { id: "local-vs-server", title: "Browser Storage vs. Server Storage" },
  { id: "voice-audio", title: "Voice Dictation & Audio Transcription" },
  { id: "ai-processing", title: "AI Structuring & Question Answering" },
  { id: "how-we-use", title: "How We Use Information" },
  { id: "legal-bases", title: "Consent & Legal Bases" },
  { id: "third-party-sharing", title: "Service Providers & No Data Sale" },
  { id: "cookies-sessions", title: "Cookies & Session Management" },
  { id: "security-controls", title: "Security Practices & Limitations" },
  { id: "retention-deletion", title: "Data Retention & Deletion" },
  { id: "your-rights", title: "Your Rights & Caregiver Controls" },
  { id: "health-adjacent", title: "Health-Adjacent Family Notes Guidance" },
  { id: "minors-authority", title: "Age Eligibility & Family Authority" },
  { id: "changes-contact", title: "Policy Updates & Grievance Contact" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentShell
      docType="privacy"
      title="Privacy Policy"
      subtitle="Clear, plain-language explanation of what Carey stores on your device, what is saved in your account, and how voice or AI features process caregiving notes."
      effectiveDateLabel="Draft — Effective [Effective Date]"
      draftNotice="Notice: This Privacy Policy reflects Carey's actual technical architecture in this release. Bracketed fields (such as [Legal Entity / Operator Name], contact emails, retention windows, and jurisdiction details) are explicit placeholders that the product owner must complete and have reviewed by qualified legal counsel prior to commercial launch."
      sections={SECTIONS}
    >
      <section id="scope-operator" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          1. Scope &amp; Operator Information
        </h2>
        <p>
          This Privacy Policy explains how <strong>{BRAND.name}</strong> (&ldquo;{BRAND.tagline}&rdquo;)
          collects, stores, processes, and protects information when you browse our public pages,
          explore Demo Mode, create a caregiver account, or use our care-coordination features.
        </p>
        <div className="rounded-[10px] bg-kora-deep border border-line p-4 text-[14px] space-y-1">
          <p>
            <strong className="text-ink">Data Controller / Operator:</strong>{" "}
            [Legal Entity / Operator Name]
          </p>
          <p>
            <strong className="text-ink">Registered / Correspondence Address:</strong>{" "}
            [Registered Street Address, City, State, PIN / Postal Code, Country]
          </p>
          <p>
            <strong className="text-ink">Privacy &amp; Grievance Contact:</strong>{" "}
            [privacy@domain-placeholder.example]
          </p>
          <p>
            <strong className="text-ink">Data Protection / Grievance Officer (if required):</strong>{" "}
            [Name / Title Placeholder]
          </p>
        </div>
      </section>

      <section id="data-you-provide" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          2. Information You Provide Directly
        </h2>
        <p>Depending on which parts of {BRAND.name} you use, you may provide:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Account registration &amp; profile details:</strong> your email address,
            password (handled and hashed directly by Supabase Auth; never stored in plaintext by{" "}
            {BRAND.name} UI code), and display name stored in your caregiver profile.
          </li>
          <li>
            <strong>Family caregiving updates:</strong> text updates you type or dictate about an
            elderly parent or family member&apos;s appointments, medicines, test reports, tasks, or
            caregiver commitments.
          </li>
          <li>
            <strong>Caregiver questions &amp; handoffs:</strong> questions you ask on the{" "}
            <em>Ask</em> screen and handoff summaries you generate or copy to share with relatives.
          </li>
          <li>
            <strong>Optional voice audio recordings:</strong> short spoken care updates if you tap
            the in-app microphone button to record and transcribe audio.
          </li>
        </ul>
      </section>

      <section id="local-vs-server" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          3. Browser Storage (<code className="font-mono text-[14px]">localStorage</code>) vs. Server Storage
        </h2>
        <p>
          It is important to understand where different categories of data live in the current
          version of {BRAND.name}:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Family care records on your device:</strong> In the current release, your family
            care timeline, people/member list, medicines, appointments, commitments, and Demo Mode
            state are stored locally in your web browser&apos;s{" "}
            <code className="font-mono text-[14px]">localStorage</code> (key{" "}
            <code className="font-mono text-[14px]">carey_rao_family_v1</code>). These local
            family records are not automatically synced to a remote database when you save an update.
          </li>
          <li>
            <strong>Account &amp; profile data on Supabase:</strong> When you create an account or
            sign in, your authentication record (email, user ID, auth events) and caregiver profile (
            <code className="font-mono text-[14px]">display_name</code>, timestamps) are stored in
            our dedicated Supabase project.
          </li>
          <li>
            <strong>Shared device caution:</strong> Because care timeline notes stay in your
            browser&apos;s <code className="font-mono text-[14px]">localStorage</code>, anyone with
            access to the same browser profile on a shared device may view locally cached updates
            until cleared.
          </li>
        </ul>
      </section>

      <section id="voice-audio" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          4. Voice Dictation &amp; Audio Transcription
        </h2>
        <p>
          {BRAND.name} never accesses your microphone in the background. Microphone access is
          requested only when you explicitly press a voice recording or browser dictation control.
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Keyboard / OS dictation (such as Wispr Flow) or Web Speech API:</strong>{" "}
            Handled directly by your operating system, keyboard tool, or browser before text enters
            our update box.
          </li>
          <li>
            <strong>In-app audio recording (<code className="font-mono text-[14px]">/api/transcribe</code>):</strong>{" "}
            If your browser records an audio clip (WAV, capped at 15 MB per upload) for
            transcription and server-side AI transcription is enabled, the clip is sent to our
            backend route solely to transcribe speech into editable draft text and is not stored
            permanently by our application route. When live transcription is disabled, an
            informational message is returned instead of processing audio externally.
          </li>
        </ul>
      </section>

      <section id="ai-processing" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          5. AI Structuring &amp; Question Answering
        </h2>
        <p>
          {BRAND.name} supports two parsing modes for turning updates into structured drafts and
          answering family questions (<code className="font-mono text-[14px]">/api/extract</code>{" "}
          and <code className="font-mono text-[14px]">/api/ask</code>):
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Deterministic Demo / Local Parser Mode:</strong> When no live AI API key is
            configured on the server, our local rule-based parser extracts dates, commitments, and
            answers on our server/app logic without calling external large-language-model providers.
          </li>
          <li>
            <strong>Live Google Gemini Mode (when enabled by operator):</strong> When a server-side{" "}
            <code className="font-mono text-[14px]">GEMINI_API_KEY</code> is configured, the update
            text or family question along with necessary roster names / relevant saved records is
            transmitted securely from our backend server to the Google Gemini API solely to draft
            structured care entries or grounded answers. API keys remain strictly on the server and
            are never exposed in browser code. [Operator note: specify your Google Gemini API plan
            &amp; data-logging/zero-retention setting here.]
          </li>
        </ul>
      </section>

      <section id="how-we-use" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          6. How We Use Collected Information
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>Authenticate caregivers, issue verification/password-reset emails, and protect routes.</li>
          <li>Display your caregiver display name and keep your profile settings up to date.</li>
          <li>Parse care updates into structured drafts and answer questions grounded in your records.</li>
          <li>Protect the platform from abuse, automated attacks, and unauthorized access.</li>
          <li>Respond to caregiver support, correction, or privacy requests when contacted at [privacy@domain-placeholder.example].</li>
        </ul>
      </section>

      <section id="legal-bases" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          7. Consent &amp; Legal Bases for Processing
        </h2>
        <p>
          Where required by applicable data-protection law (such as India&apos;s Digital Personal
          Data Protection Act, 2023, or similar frameworks where applicable — [Confirm Governing Law
          with Legal Counsel]), we process personal information based on: (a) your explicit consent
          when signing up or submitting an update/audio clip, (b) performing the care-coordination
          service you requested, and (c) legitimate security &amp; fraud-prevention obligations.
          You may withdraw consent for future server processing by discontinuing use and requesting
          account deletion.
        </p>
      </section>

      <section id="third-party-sharing" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          8. Infrastructure Subprocessors &amp; No Sale of Data
        </h2>
        <p>
          <strong>We do not sell, rent, or trade</strong> your personal data or family caregiving
          notes to advertisers, data brokers, or insurance companies. We use only core technical
          infrastructure providers needed to operate the web app:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Vercel</strong> — web application hosting, HTTPS termination, and serverless API
            execution ([Confirm Hosting Region]).
          </li>
          <li>
            <strong>Supabase</strong> — caregiver user authentication, session token management, and
            Postgres <code className="font-mono text-[14px]">public.profiles</code> storage.
          </li>
          <li>
            <strong>Google Gemini API (optional, only when live AI mode is configured)</strong> —
            server-side structuring of care text, Q&amp;A, and audio transcription.
          </li>
        </ul>
      </section>

      <section id="cookies-sessions" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          9. Cookies &amp; Essential Session Tokens
        </h2>
        <p>
          {BRAND.name} uses strictly necessary authentication cookies set via{" "}
          <code className="font-mono text-[14px]">@supabase/ssr</code> to keep signed-in caregivers
          logged in across page navigation and enforce route access controls on the server.
          We do <strong>not</strong> place third-party advertising trackers, behavioral profiling
          cookies, or social-media tracking pixels.
        </p>
      </section>

      <section id="security-controls" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          10. Security Practices &amp; Transparent Limitations
        </h2>
        <p>
          Implemented technical safeguards in this codebase include HTTPS transport in deployment,
          PostgreSQL Row-Level Security (RLS) restricting profile access to{" "}
          <code className="font-mono text-[14px]">auth.uid()</code>, strict server-side{" "}
          <code className="font-mono text-[14px]">zod</code> request validation,{" "}
          <code className="font-mono text-[14px]">Cache-Control: no-store</code> on authenticated
          pages and API responses, HTTP security headers (Content Security Policy,{" "}
          <code className="font-mono text-[14px]">X-Frame-Options: DENY</code>,{" "}
          <code className="font-mono text-[14px]">nosniff</code>), and keeping private API keys out
          of browser JavaScript bundles.
        </p>
        <p>
          No system can guarantee absolute security, and {BRAND.name} does not currently claim
          external regulatory compliance certifications (such as HIPAA, DISHA, SOC 2, or ISO 27001).
        </p>
      </section>

      <section id="retention-deletion" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          11. Data Retention &amp; Deletion
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Device <code className="font-mono text-[14px]">localStorage</code> data:</strong>{" "}
            Remains in your browser until you use the in-app Reset control or clear browser site
            data.
          </li>
          <li>
            <strong>Account &amp; profile records:</strong> Retained while your account remains
            active, and deleted within [Specify Deletion SLA, e.g., 30 days] of a verified deletion
            request unless temporary retention is required by law or security backup cycles
            ([Specify Backup Retention Window]).
          </li>
        </ul>
      </section>

      <section id="your-rights" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          12. Your Rights &amp; Caregiver Choices
        </h2>
        <p>Subject to applicable law, you have the right to:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Use Demo Mode without creating an account or registering an email address.</li>
          <li>
            View and edit your caregiver display name directly on the{" "}
            <Link href="/profile" className="text-neel font-medium hover:underline">
              Profile page
            </Link>{" "}
            once signed in.
          </li>
          <li>Request access to, correction of, or erasure of your registered account data.</li>
          <li>
            Raise a grievance or privacy question by contacting [privacy@domain-placeholder.example].
          </li>
        </ul>
      </section>

      <section id="health-adjacent" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          13. Guidance on Sensitive Caregiving &amp; Health-Adjacent Notes
        </h2>
        <p>
          Family updates may contain health-adjacent details (doctor visits, dosages, symptoms, and
          caregiver availability). Please record only information necessary for family coordination,
          and avoid storing Aadhaar/government ID numbers, bank PINs, or payment card details inside
          free-text care notes.
        </p>
      </section>

      <section id="minors-authority" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          14. Age Eligibility &amp; Family Authority
        </h2>
        <p>
          {BRAND.name} is intended for adult caregivers aged [Minimum Age, e.g., 18 years] or older.
          When you record updates or appointments about an elderly parent or relative, you
          represent that you have their consent or lawful family authority to coordinate their care.
        </p>
      </section>

      <section id="changes-contact" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          15. Updates to This Policy &amp; Contact Us
        </h2>
        <p>
          We may update this Privacy Policy as {BRAND.name} adds new capabilities (for example,
          multi-device cloud family sync). Material updates will carry a revised effective date on
          this page and, where appropriate, notice at sign-in.
        </p>
        <p>
          Questions, correction requests, or deletion inquiries should be sent to:{" "}
          <strong>[privacy@domain-placeholder.example]</strong> at{" "}
          <strong>[Registered Street Address Placeholder]</strong>. Also review our{" "}
          <Link href="/terms" className="text-neel font-medium hover:underline">
            Terms &amp; Conditions
          </Link>
          .
        </p>
      </section>
    </LegalDocumentShell>
  );
}
