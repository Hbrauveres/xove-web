import { API_TYPES } from "../constants/image.constants";

/** Whether the API takes the file as it is (a PNG or a JPEG); another kind is redrawn first. */
export const sentAsIs = (file: Blob): boolean => API_TYPES.includes(file.type);
