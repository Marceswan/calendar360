import { createElement } from "lwc";
import Calendar from "c/calendar";

describe("calendar color resolution", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
    jest.clearAllMocks();
  });

  it("renders without errors when colorField is configured", () => {
    const element = createElement("c-calendar", { is: Calendar });

    const today = new Date();
    element.calendarData = {
      date: today,
      durations: [
        {
          id: "1",
          fromDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            9,
            0
          ),
          toDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            10,
            0
          ),
          title: "Test Meeting",
          type: "one",
          Status: "Meeting"
        }
      ],
      configuration: {
        period: "month",
        colorField: "Status"
      },
      highlightedDays: []
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      // Verify the component rendered without errors
      // Wire adapter returns undefined in test (no emit), so colorMap is empty
      // This validates the resolve pipeline doesn't throw with empty colorMap
      expect(element).toBeTruthy();
      const weekdays = element.shadowRoot.querySelectorAll(
        "div.top-row-element"
      );
      expect(weekdays.length).toBe(7);
    });
  });

  it("renders without errors when no colorField configured", () => {
    const element = createElement("c-calendar", { is: Calendar });

    const today = new Date();
    element.calendarData = {
      date: today,
      durations: [
        {
          id: "1",
          fromDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            9,
            0
          ),
          toDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            10,
            0
          ),
          title: "Test",
          type: "one"
        }
      ],
      configuration: {
        period: "month"
      },
      highlightedDays: []
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      expect(element).toBeTruthy();
      const weekdays = element.shadowRoot.querySelectorAll(
        "div.top-row-element"
      );
      expect(weekdays.length).toBe(7);
    });
  });

  it("resolveColor returns null when colorMap is empty", () => {
    const element = createElement("c-calendar", { is: Calendar });

    const today = new Date();
    element.calendarData = {
      date: today,
      durations: [
        {
          id: "1",
          fromDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            9,
            0
          ),
          toDateTime: new Date(
            today.getFullYear(),
            today.getMonth(),
            today.getDate(),
            10,
            0
          ),
          title: "Test",
          type: "one",
          Status: "Meeting"
        }
      ],
      configuration: {
        period: "month",
        colorField: "Status"
      },
      highlightedDays: []
    };

    document.body.appendChild(element);

    return Promise.resolve().then(() => {
      // With empty colorMap, durations should not have backgroundColor set
      const durations = element.calendarData;
      durations.forEach((d) => {
        expect(d.backgroundColor).toBeUndefined();
      });
    });
  });
});
