import { expect, it } from "vitest";
import { aProfile } from "@testing/factories/profile.factory";
import { bannerWords, pictureWords } from "./tile-words.util";

const colours = { type: "spots" as const, colours: [{ colour: "#7b3fd6", strength: 70, x: 20, y: 30 }] };

it("says the picture is the photo or just the initial", () => {
  expect(pictureWords(aProfile({ picture: null }))).toBe("Just your initial");
  expect(pictureWords(aProfile({ picture: "/p.webp" }))).toBe("Your photo");
});

it("says the banner is the photo, the person's colours, or drawn from the code, by what shows", () => {
  expect(bannerWords(aProfile({ banner: null, bannerColours: null }))).toBe("Drawn from your code");
  expect(bannerWords(aProfile({ banner: null, bannerColours: colours }))).toBe("Your colours");
  expect(bannerWords(aProfile({ banner: "/b.webp", bannerColours: colours, bannerShows: "colours" }))).toBe(
    "Your colours",
  );
  expect(bannerWords(aProfile({ banner: "/b.webp", bannerShows: "image" }))).toBe("Your photo");
});
