/** Where the image sits in the frame: its zoom (1 covers the frame) and how far its centre moved. */
export type CropView = { zoom: number; x: number; y: number };

/** Where a drag last was, in the page's pixels. */
export type DragPoint = { x: number; y: number };

/** A photo area's drawing size, and how wide the kept part is in it. */
export type StageSize = { width: number; height: number; kept: number };

/** The photo's view, kept with the image it was made on, and whether it was moved since. */
export type HeldPhoto = { image: ImageBitmap | null; view: CropView; moved: boolean };
