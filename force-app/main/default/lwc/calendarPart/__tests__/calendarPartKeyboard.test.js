import { createElement } from "lwc";
import CalendarPart from "c/calendarPart";

const createPart = (overrides = {}) => {
  const element = createElement("c-calendar-part", { is: CalendarPart });
  element.index = "test-1";
  element.title = "Test Event";
  element.fromDateTime = new Date("2026-03-10T09:00:00");
  element.toDateTime = new Date("2026-03-10T10:00:00");
  element.configuration = { period: "month", readOnly: false, ...overrides };
  element.type = "one";
  Object.assign(element, overrides);
  document.body.appendChild(element);
  return element;
};

describe("calendarPart keyboard support", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("dispatches partclick on Enter key", () => {
    const element = createPart();
    const handler = jest.fn();
    element.addEventListener("partclick", handler);

    return Promise.resolve().then(() => {
      const div = element.shadowRoot.querySelector(
        '[data-name="surroundingDiv"]'
      );
      div.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
      );
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });

  it("dispatches partclick on Space key", () => {
    const element = createPart();
    const handler = jest.fn();
    element.addEventListener("partclick", handler);

    return Promise.resolve().then(() => {
      const div = element.shadowRoot.querySelector(
        '[data-name="surroundingDiv"]'
      );
      div.dispatchEvent(
        new KeyboardEvent("keydown", { key: " ", bubbles: true })
      );
      expect(handler).toHaveBeenCalledTimes(1);
    });
  });

  it("does not dispatch events when readOnly", () => {
    const element = createPart({
      configuration: { period: "month", readOnly: true }
    });
    const handler = jest.fn();
    element.addEventListener("partclick", handler);

    return Promise.resolve().then(() => {
      const div = element.shadowRoot.querySelector(
        '[data-name="surroundingDiv"]'
      );
      div.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
      );
      expect(handler).not.toHaveBeenCalled();
    });
  });
});
