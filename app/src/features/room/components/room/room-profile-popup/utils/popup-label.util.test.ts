import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { popupLabel } from "./popup-label.util";

it("names mine as mine, someone's by their name, and one not in yet plainly", () => {
  const marina = { status: "ready" as const, profile: aProfile({ name: "Marina" }) };

  expect(popupLabel(marina, true)).toBe("Your profile");
  expect(popupLabel(marina, false)).toBe("Marina's profile");
  expect(popupLabel({ status: "loading" }, false)).toBe("Profile");
});
