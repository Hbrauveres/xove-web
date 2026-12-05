import { IMAGE_FAILED } from "../../../constants/profile-words.constants";

/** What a refused file or a failed call says: its own words, or the image's general failure. */
export const failureText = (e: unknown) => (e instanceof Error && e.message ? e.message : IMAGE_FAILED);
