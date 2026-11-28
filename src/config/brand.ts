/**
 * Single source of truth for Carey branding (name, tagline, assets, and CSS token references).
 * Raw hex values are defined centrally in src/app/globals.css.
 */
export const BRAND = {
  name: "Carey",
  tagline: "Your family's shared memory for care",
  assets: {
    primaryLogo: "/brand/carey-logo-primary.png",
    reversedLogo: "/brand/carey-logo-reversed.png",
    mark: "/brand/carey-mark.png",
    wordmark: "/brand/carey-wordmark.png",
    appIcon: "/brand/carey-app-icon.png",
  },
  colors: {
    kora: "var(--color-kora)",
    card: "var(--color-card)",
    ink: "var(--color-ink)",
    neel: "var(--color-neel)",
    neelSoft: "var(--color-neel-soft)",
    haldi: "var(--color-haldi)",
    haldiSoft: "var(--color-haldi-soft)",
    tulsi: "var(--color-tulsi)",
    tulsiSoft: "var(--color-tulsi-soft)",
    sindoor: "var(--color-sindoor)",
    sindoorSoft: "var(--color-sindoor-soft)",
    sindoorText: "var(--color-sindoor-text)",
    mist: "var(--color-mist)",
    stone: "var(--color-stone)",
    line: "var(--color-line)",
  },
} as const;
