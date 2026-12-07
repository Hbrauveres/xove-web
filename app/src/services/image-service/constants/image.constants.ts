/** What a picture or a banner may be chosen from: the browser decodes it before the crop. */
export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
/** The most a chosen file may weigh: 5 MB (5 × 1024 × 1024 bytes), the API's limit too. */
export const IMAGE_MAX_BYTES = 5_242_880;
/** What the API keeps as it is: anything else the browser opens is redrawn as one of these first. */
export const API_TYPES = ["image/png", "image/jpeg"];
/** Said when a kept image can't be loaded back. */
export const IMAGE_UNREACHABLE = "That image couldn't be loaded. Try again.";
/** Said when a file can't be used, whatever the reason. */
export const IMAGE_REFUSED = "Choose a PNG, JPEG or WebP image, up to 5 MB.";
/** A crop with no see-through pixel is sent as a JPEG this good: far smaller than a PNG. */
export const JPEG_QUALITY = 0.92;
/** A pixel's opacity, fully opaque. */
export const OPAQUE = 255;
/** Every pixel's opacity is the 4th of its 4 values (red, green, blue, opacity). */
export const RGBA = 4;
