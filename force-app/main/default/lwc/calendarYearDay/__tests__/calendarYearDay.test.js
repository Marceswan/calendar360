import { createElement } from "lwc";
import CalendarYearDay from "c/calendarYearDay";

describe("c-calendar-year-day", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("renders day label without highlight", () => {
    const element = createElement("c-calendar-year-day", {
      is: CalendarYearDay
    });
    element.day = { label: "4", id: "2025-4-4" };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      const span = element.shadowRoot.querySelector("span");
      expect(span).toBeTruthy();
      expect(span.textContent).toBe("4");
    });
  });

  it("renders highlighted day with correct class", () => {
    const element = createElement("c-calendar-year-day", {
      is: CalendarYearDay
    });
    element.day = {
      label: "4",
      id: "2025-4-4",
      highlight: { type: ["one"] }
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      const link = element.shadowRoot.querySelector("a");
      expect(link).toBeTruthy();
      expect(link.className).toContain("highlighted-0");
    });
  });
});
