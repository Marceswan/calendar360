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

  it("renders highlighted day with color dots", () => {
    const element = createElement("c-calendar-year-day", {
      is: CalendarYearDay
    });
    element.day = {
      label: "4",
      id: "2025-4-4",
      highlight: { type: ["one"], colors: ["#CFEBFE"] }
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      const yearDay = element.shadowRoot.querySelector(".year-day");
      expect(yearDay).toBeTruthy();
      const dots = element.shadowRoot.querySelectorAll(".color-dot");
      expect(dots.length).toBe(1);
    });
  });

  it("renders multiple color dots", () => {
    const element = createElement("c-calendar-year-day", {
      is: CalendarYearDay
    });
    element.day = {
      label: "10",
      id: "2025-4-10",
      highlight: { type: ["one", "two"], colors: ["#CFEBFE", "#DAA520"] }
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      const dots = element.shadowRoot.querySelectorAll(".color-dot");
      expect(dots.length).toBe(2);
    });
  });

  it("shows overflow indicator for more than 4 colors", () => {
    const element = createElement("c-calendar-year-day", {
      is: CalendarYearDay
    });
    element.day = {
      label: "15",
      id: "2025-4-15",
      highlight: {
        type: ["one", "two", "three", "four", "five"],
        colors: ["#CFEBFE", "#DAA520", "#ADFF2F", "#FFC0CB", "#53BED6"]
      }
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      const dots = element.shadowRoot.querySelectorAll(".color-dot");
      expect(dots.length).toBe(4);
      const overflow = element.shadowRoot.querySelector(".overflow-indicator");
      expect(overflow).toBeTruthy();
      expect(overflow.textContent).toBe("+");
    });
  });
});
