import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocumentShell, type LegalSectionItem } from "@/components/LegalDocumentShell";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: `Terms & Conditions — ${BRAND.name}`,
  description:
    "Terms of use for Carey family care coordination, including explicit non-medical, emergency, and AI-output accuracy disclaimers.",
};

const SECTIONS: LegalSectionItem[] = [
  { id: "acceptance-operator", title: "Acceptance of Terms & Operator Info" },
  { id: "non-medical-emergency", title: "Non-Medical & Emergency Disclaimer" },
  { id: "ai-parser-accuracy", title: "AI & Parser Accuracy Notice" },
  { id: "eligibility-accounts", title: "Eligibility & Account Security" },
  { id: "family-authority", title: "Family Caregiver Consent & Authority" },
  { id: "acceptable-use", title: "Acceptable Use & Prohibited Conduct" },
  { id: "demo-vs-account", title: "Demo Mode vs. Protected Workspace" },
  { id: "user-content", title: "Your Content & Limited Service License" },
  { id: "intellectual-property", title: "Intellectual Property & Carey Brand" },
  { id: "third-party-services", title: "Third-Party Infrastructure" },
  { id: "privacy-reference", title: "Privacy & Data Practices" },
  { id: "availability-changes", title: "Service Availability & Local Storage Risk" },
  { id: "suspension-termination", title: "Suspension & Termination" },
  { id: "warranty-disclaimer", title: "Disclaimer of Warranties" },
  { id: "liability-indemnity", title: "Limitation of Liability" },
  { id: "governing-law-contact", title: "Governing Law & Contact" },
];

export default function TermsAndConditionsPage() {
  return (
    <LegalDocumentShell
      docType="terms"
      title="Terms & Conditions"
      subtitle="Clear rules, safety boundaries, and shared expectations for families coordinating elder care using Carey."
      effectiveDateLabel="Draft — Effective [Effective Date]"
      draftNotice="Notice: These Terms & Conditions are an initial product draft aligned with Carey's implemented architecture. Bracketed legal placeholders ([Legal Entity Name], jurisdiction, liability caps, and support contacts) must be finalized and approved by qualified legal counsel before public or commercial operation."
      sections={SECTIONS}
    >
      <section id="acceptance-operator" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          1. Acceptance of Terms &amp; Operator Information
        </h2>
        <p>
          By creating an account, signing in, using Demo Mode, or otherwise accessing{" "}
          <strong>{BRAND.name}</strong> (&ldquo;{BRAND.tagline}&rdquo;), you agree to be bound by
          these Terms &amp; Conditions. If you do not agree, please do not use the service.
        </p>
        <div className="rounded-[10px] bg-kora-deep border border-line p-4 text-[14px] space-y-1">
          <p>
            <strong className="text-ink">Service Operator:</strong> [Legal Entity / Operator Name]
          </p>
          <p>
            <strong className="text-ink">Registered Office:</strong>{" "}
            [Registered Street Address, City, State, PIN / Postal Code, Country]
          </p>
          <p>
            <strong className="text-ink">Support &amp; Legal Notices:</strong>{" "}
            [support@domain-placeholder.example]
          </p>
        </div>
      </section>

      <section id="non-medical-emergency" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          2. Important Non-Medical &amp; Emergency Disclaimer
        </h2>
        <div className="rounded-[10px] bg-sindoor-soft border border-sindoor px-4 py-4 space-y-2 text-ink">
          <p className="font-semibold text-sindoor-text">
            {BRAND.name} is a personal family-coordination tool — NOT a medical device, clinical
            system, electronic health record (EHR), or healthcare provider.
          </p>
          <ul className="list-disc pl-5 space-y-1.5 text-[14.5px]">
            <li>
              <strong>No medical advice:</strong> Nothing displayed in {BRAND.name} (including
              timeline entries, medication reminders, handoffs, or Q&amp;A replies) constitutes
              medical advice, diagnosis, prescription guidance, or treatment. Always consult a
              licensed doctor or pharmacist regarding medications, symptoms, and care decisions.
            </li>
            <li>
              <strong>No emergency monitoring:</strong> Do not rely on {BRAND.name} during a
              medical emergency. In any urgent situation, immediately call local emergency services
              (for example, <strong>112</strong> or <strong>108</strong> in India, or your local
              emergency hotline) or visit the nearest hospital.
            </li>
          </ul>
        </div>
      </section>

      <section id="ai-parser-accuracy" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          3. AI-Generated &amp; Parser Output Accuracy Notice
        </h2>
        <p>
          {BRAND.name} uses automated rule-based parsing and, where configured, Google Gemini AI to
          structure spoken or typed updates into appointments, tasks, medicines, and answers.
          Automated language tools and speech transcription can mishear names, misinterpret dates,
          omit context, or misattribute commitments.
        </p>
        <p>
          <strong>You are responsible for reviewing every extracted draft before saving</strong>{" "}
          and verifying critical medical dates, dosages, and test reports against original doctor
          prescriptions or lab sheets.
        </p>
      </section>

      <section id="eligibility-accounts" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          4. Eligibility &amp; Account Security
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>You must be at least [Minimum Age, e.g., 18 years] old and able to form a binding agreement under applicable law.</li>
          <li>Provide accurate registration information and choose a strong, unique password.</li>
          <li>Keep your password and email account secure, and notify [support@domain-placeholder.example] immediately if you suspect unauthorized access.</li>
        </ul>
      </section>

      <section id="family-authority" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          5. Family Caregiver Consent &amp; Authority
        </h2>
        <p>
          When recording care updates, appointment notes, or names of relatives or parents inside{" "}
          {BRAND.name}, you confirm that you have the elder&apos;s consent or appropriate family
          authority to record and organize that information for caregiving coordination.
        </p>
      </section>

      <section id="acceptable-use" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          6. Acceptable Use &amp; Prohibited Conduct
        </h2>
        <p>You agree not to misuse {BRAND.name}. In particular, you must not:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>Attempt to bypass authentication, probe private endpoints, or access other users&apos; data.</li>
          <li>Upload malicious code, oversized payloads, or automated spam/denial-of-service traffic.</li>
          <li>Reverse-engineer protected server logic, scrape accounts, or impersonate another caregiver.</li>
          <li>Store unlawful content or misuse {BRAND.name} for commercial resale without written authorization.</li>
        </ul>
      </section>

      <section id="demo-vs-account" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          7. Demo Mode vs. Authenticated Workspace
        </h2>
        <p>
          {BRAND.name} provides a public sample experience (
          <Link href="/demo" className="text-neel font-medium hover:underline">
            Demo Mode
          </Link>
          ) preloaded with fictional family care records so prospective caregivers can explore the
          interface without creating an account. Demo Mode and local workspace updates reside in
          browser <code className="font-mono text-[14px]">localStorage</code> on your current device
          and may be cleared at any time by browser cleanup or reset actions.
        </p>
      </section>

      <section id="user-content" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          8. Your Content &amp; Limited License to Operate
        </h2>
        <p>
          You retain all rights to the caregiving notes, tasks, questions, and profile details you
          create. You grant {BRAND.name} a limited, non-exclusive license solely to process,
          structure, display, and transmit your submitted inputs as necessary to provide the features
          you invoke.
        </p>
      </section>

      <section id="intellectual-property" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          9. Intellectual Property &amp; Carey Brand Assets
        </h2>
        <p>
          The {BRAND.name} name, logo artwork, Haldi &amp; Neel design system, user interface,
          and application code (excluding user-created notes and open-source components under their
          respective licenses) belong to [Legal Entity / Operator Name].
        </p>
      </section>

      <section id="third-party-services" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          10. Third-Party Services &amp; Infrastructure
        </h2>
        <p>
          {BRAND.name} relies on third-party infrastructure such as Vercel, Supabase, and
          (when enabled) Google Gemini APIs. Temporary outages or upstream service interruptions by
          those providers may affect sign-in, transcription, or live AI extraction.
        </p>
      </section>

      <section id="privacy-reference" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          11. Privacy &amp; Data Handling
        </h2>
        <p>
          Your use of {BRAND.name} is also governed by our{" "}
          <Link href="/privacy" className="text-neel font-medium hover:underline">
            Privacy Policy
          </Link>
          , which explains device-local storage, Supabase account data, audio handling, and
          security controls.
        </p>
      </section>

      <section id="availability-changes" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          12. Service Availability, Backups &amp; Updates
        </h2>
        <p>
          Because family updates in the current version are stored inside your browser&apos;s{" "}
          <code className="font-mono text-[14px]">localStorage</code>, clearing browser storage,
          switching devices, or using private/incognito sessions will not preserve local updates.
          Always keep critical prescriptions, test reports, and medical records backed up
          independently. We may update or discontinue features with reasonable notice where
          practicable.
        </p>
      </section>

      <section id="suspension-termination" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          13. Account Suspension &amp; Termination
        </h2>
        <p>
          You may stop using {BRAND.name} at any time and request account deletion via{" "}
          [support@domain-placeholder.example]. We may suspend or terminate accounts that violate
          these Terms, threaten platform security, or remain inactive per [Inactivity Policy
          Placeholder].
        </p>
      </section>

      <section id="warranty-disclaimer" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          14. Disclaimer of Warranties
        </h2>
        <p>
          To the fullest extent permitted by applicable law, {BRAND.name} is provided on an
          &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of any kind,
          whether express or implied, including implied warranties of accuracy, uninterrupted
          availability, fitness for a particular medical or caregiving purpose, or non-infringement.
        </p>
      </section>

      <section id="liability-indemnity" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          15. Limitation of Liability &amp; Indemnity Notice
        </h2>
        <p>
          [Placeholder pending legal counsel review:] To the extent permitted by applicable law,
          [Legal Entity / Operator Name] shall not be liable for indirect, incidental, special, or
          consequential damages, loss of browser-local data, missed appointments, or reliance on
          automated parser/AI summaries, and aggregate direct liability shall not exceed [Specify
          Statutory / Contractual Liability Cap]. Nothing in these Terms excludes liability that
          cannot lawfully be excluded under applicable consumer-protection laws.
        </p>
      </section>

      <section id="governing-law-contact" className="scroll-mt-6 space-y-3">
        <h2 className="font-display text-[20px] font-bold text-ink">
          16. Governing Law, Disputes &amp; Contact Information
        </h2>
        <p>
          These Terms shall be governed by the laws of [Governing Jurisdiction, e.g., India], with
          exclusive jurisdiction in the courts of [City / State Jurisdiction Placeholder], without
          affecting mandatory consumer protections applicable in your place of residence.
        </p>
        <p>
          For support, legal notices, or updates to these Terms, contact{" "}
          <strong>[support@domain-placeholder.example]</strong> or write to{" "}
          <strong>[Registered Office Address Placeholder]</strong>.
        </p>
      </section>
    </LegalDocumentShell>
  );
}
