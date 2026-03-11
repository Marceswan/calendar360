import { getHeight } from "../calendarPartUtils";

describe("calendarPartUtils", () => {
  it("getHeight returns correct height for one-hour duration", () => {
    const from = new Date("2020-01-01T09:00:00.000Z");
    const to = new Date("2020-01-01T10:00:00.000Z");
    const result = getHeight(from, to);
    expect(result).toBeGreaterThan(0);
  });
});
