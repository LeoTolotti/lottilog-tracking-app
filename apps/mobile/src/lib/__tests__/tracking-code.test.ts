import { newTrackingCode } from "../tracking-code";

describe("newTrackingCode", () => {
  it("has the LL-XXXX-XXXX-XXXX shape without I or O", () => {
    for (let i = 0; i < 200; i++) {
      expect(newTrackingCode()).toMatch(/^LL-[0-9A-HJ-NP-Z]{4}-[0-9A-HJ-NP-Z]{4}-[0-9A-HJ-NP-Z]{4}$/);
    }
  });

  it("uses the random source it is given", () => {
    expect(newTrackingCode(() => 0)).toBe("LL-0000-0000-0000");
    expect(newTrackingCode(() => 0.9999)).toBe("LL-ZZZZ-ZZZZ-ZZZZ");
  });
});
