import { describe, expect, it } from "vitest";
import { PICKER } from "../constants/colour-picker.constants";
import { pickerPlace } from "./picker-place.util";

const roomy = () => ({ width: 1920, height: 1080 });

describe("where the picker floats", () => {
  it("sits under its button, lined up with it", () => {
    expect(pickerPlace({ left: 400, top: 300, bottom: 336 }, roomy())).toEqual({ left: 400, top: 336 + PICKER.gap });
  });

  it("goes over its button near the window's foot", () => {
    const place = pickerPlace({ left: 400, top: 900, bottom: 936 }, roomy());
    expect(place.top + PICKER.height).toBe(900 - PICKER.gap);
  });

  it("never leaves the window at the side", () => {
    expect(pickerPlace({ left: 1900, top: 300, bottom: 336 }, roomy()).left).toBe(1920 - PICKER.width - PICKER.margin);
    expect(pickerPlace({ left: -20, top: 300, bottom: 336 }, roomy()).left).toBe(PICKER.margin);
  });

  it("stays under its button in a window too short for either, never off its top", () => {
    expect(pickerPlace({ left: 10, top: 100, bottom: 130 }, { width: 800, height: 320 }).top).toBe(130 + PICKER.gap);
  });

  it("grows its sizes with the room's scale, so it stays inside the window", () => {
    const place = pickerPlace({ left: 1900, top: 300, bottom: 336 }, { ...roomy(), scale: 2 });
    expect(place).toEqual({ left: 1920 - 2 * (PICKER.width + PICKER.margin), top: 336 + 2 * PICKER.gap });
  });
});
