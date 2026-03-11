import { createElement } from "lwc";
import CalendarPart from "c/calendarPart";

describe("c-calendar-part", () => {
  afterEach(() => {
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it("calendarPart: behaviour when month", () => {
    const element = createElement("c-calendar-part", {
      is: CalendarPart
    });

    populateElement(element, "month");

    document.body.appendChild(element);

    const div = element.shadowRoot.querySelector("div");
    // classDivMain builds: 'title main positioned <selected> <type> <heightClass>'
    // With no type, selected, or fixedHeight, result includes empty/undefined segments
    expect(div.className).toContain("positioned");
    expect(div.className).toContain("main");
  });

  it("calendarPart: behaviour when week with stackedWeek", () => {
    const element = createElement("c-calendar-part", {
      is: CalendarPart
    });

    populateElement(element, "week", { stackedWeek: true });

    document.body.appendChild(element);

    const div = element.shadowRoot.querySelector("div");
    expect(div.className).toContain("stackedWeek");
  });

  it("calendarPart: behaviour when week without stackedWeek", () => {
    const element = createElement("c-calendar-part", {
      is: CalendarPart
    });

    populateElement(element, "week");

    document.body.appendChild(element);

    const div = element.shadowRoot.querySelector("div");
    expect(div.className).toContain("positioned");
  });

  function populateElement(element, period = "month", extraConfig = {}) {
    element.index = "0";
    element.title = "Meeting in Havanna";
    element.fromDateTime = new Date("2020-01-01T08:00:00.000Z");
    element.toDateTime = new Date("2020-01-01T09:00:00.000Z");
    element.configuration = {
      period: period,
      readOnly: false,
      ...extraConfig
    };
  }
});
