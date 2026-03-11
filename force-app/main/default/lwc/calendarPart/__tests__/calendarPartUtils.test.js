import { getHeight, getContrastColor } from "../calendarPartUtils";

describe("calendarPartUtils", () => {
  describe("getHeight", () => {
    it("returns correct height for one-hour duration", () => {
      const from = new Date("2020-01-01T09:00:00.000Z");
      const to = new Date("2020-01-01T10:00:00.000Z");
      const result = getHeight(from, to);
      expect(result).toBeGreaterThan(0);
    });
  });

  describe("getContrastColor", () => {
    it("returns black for light backgrounds", () => {
      expect(getContrastColor("#CFEBFE")).toBe("#000000");
      expect(getContrastColor("#FFFFFF")).toBe("#000000");
      expect(getContrastColor("#ADFF2F")).toBe("#000000");
      expect(getContrastColor("#FFC0CB")).toBe("#000000");
    });

    it("returns white for dark backgrounds", () => {
      expect(getContrastColor("#000000")).toBe("#FFFFFF");
      expect(getContrastColor("#333333")).toBe("#FFFFFF");
      expect(getContrastColor("#800000")).toBe("#FFFFFF");
    });

    it("returns black for null/undefined/empty input", () => {
      expect(getContrastColor(null)).toBe("#000000");
      expect(getContrastColor(undefined)).toBe("#000000");
      expect(getContrastColor("")).toBe("#000000");
    });
  });
});
