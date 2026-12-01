import { describe, expect, it, vi } from "vitest";

vi.mock("../server/functions/amazon.ts", () => ({
  amazonDatenabrufStartenFn: vi.fn(),
  amazonDatenabrufStandFn: vi.fn(),
  amazonDatenabrufAbbrechenFn: vi.fn(),
  amazonDatenabrufMeldungenSchliessenFn: vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ invalidate: vi.fn() }) }));

import { laufText } from "./AmazonAbruf.tsx";

const JETZT = Date.parse("2026-11-26T10:00:00Z");

const stand = (teil: Partial<Parameters<typeof laufText>[0]>): Parameters<typeof laufText>[0] =>
  ({
    laeuft: true,
    gestartet: "2026-11-26T09:58:00.000Z",
    phase: "laden",
    nummer: 1,
    gesamt: 3,
    wartenBis: null,
    zuletzt: null,
    abbrechenAngefragt: false,
    meldungen: [],
    ...teil,
  }) as Parameters<typeof laufText>[0];

describe("laufText", () => {
  it("sagt beim Abbrechen, dass der Abruf beendet wird", () => {
    expect(laufText(stand({ abbrechenAngefragt: true })).phase).toBe("Wird beendet …");
  });

  it("nennt bei Drosselung der Liste die Liste statt „Report 0 von 0“", () => {
    const text = laufText(stand({ phase: "warten", nummer: 0, gesamt: 0, wartenBis: "2026-11-26T10:01:00.000Z" }), JETZT);
    expect(text.phase).toContain("Liste der Abrechnungen");
    expect(text.phase).not.toContain("Report 0 von 0");
  });
});
