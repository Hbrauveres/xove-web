/** What the image's popup asks of its crop: the kept part, drawn at the API's exact size. */
export interface CropHandle {
  crop: () => Promise<Blob>;
}
