import { LightningElement, api } from "lwc";

export default class CalendarYearDay extends LightningElement {
  // day e.g. {"label":"4","id":"2025-4-4"}
  @api
  day;

  get colors() {
    if (!this.day.highlight || !this.day.highlight.colors) return [];
    // Limit to 4 visible dots
    return this.day.highlight.colors.slice(0, 4).map((color, index) => ({
      color,
      key: `dot-${index}`,
      style: `background-color: ${color};`
    }));
  }

  get hasOverflow() {
    return this.day.highlight?.colors?.length > 4;
  }

  get hasHighlight() {
    return !!this.day.highlight;
  }

  // ----------------------------------------------------------------------------------------------------------------

  handleDayClick() {
    const e = new CustomEvent("dayclick", { detail: new Date(this.day.id) });
    this.dispatchEvent(e);
  }

  handlePartClick() {
    const e = new CustomEvent("partclick", { detail: new Date(this.day.id) });
    this.dispatchEvent(e);
  }

  handleKeydown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (this.day.highlight) {
        this.handlePartClick(event);
      } else {
        this.handleDayClick(event);
      }
    }
  }
}
