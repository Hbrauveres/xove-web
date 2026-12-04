/** Where the image sits in the frame: its zoom (1 covers the frame) and how far its centre moved. */
export type CropView = { zoom: number; x: number; y: number };

/** Where a drag last was, in the page's pixels. */
export type DragPoint = { x: number; y: number };

/** What the popup asks of its crop: the kept part, drawn at the API's exact size. */
export interface CropHandle {
  crop: () => Promise<Blob>;
}
