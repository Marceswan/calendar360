import { createElement } from "lwc";
import Calendar from "c/calendar";

const mockCalendarData = require("./data/calendarData.json");

const createCalendar = () => {
  const element = createElement("c-calendar", { is: Calendar });
  document.body.appendChild(element);

  const data = JSON.parse(JSON.stringify(mockCalendarData));
  data.durations.forEach((duration) => {
    duration.fromDateTime = new Date(duration.fromDateTime);
    duration.toDateTime = new Date(duration.toDateTime);
  });
  data.date = new Date(data.date);
  data.highlightedDays = data.highlightedDays.map((day) => new Date(day));
  element.calendarData = data;
  return element;
};

describe("calendar keyboard navigation", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("dispatches datechange on ArrowLeft key", () => {
    const element = createCalendar();
    const handler = jest.fn();
    element.addEventListener("datechange", handler);

    return Promise.resolve().then(() => {
      const card = element.shadowRoot.querySelector("article");
      card.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })
      );
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });

  it("dispatches datechange on ArrowRight key", () => {
    const element = createCalendar();
    const handler = jest.fn();
    element.addEventListener("datechange", handler);

    return Promise.resolve().then(() => {
      const card = element.shadowRoot.querySelector("article");
      card.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })
      );
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });

  it('navigates to today on "t" key', () => {
    const element = createCalendar();
    const handler = jest.fn();
    element.addEventListener("datechange", handler);

    return Promise.resolve().then(() => {
      const card = element.shadowRoot.querySelector("article");
      card.dispatchEvent(
        new KeyboardEvent("keydown", { key: "t", bubbles: true })
      );
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });
});
