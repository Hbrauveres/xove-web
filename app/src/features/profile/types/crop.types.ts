import type { useCropView } from "../hooks/use-crop-view.hook";

/** Where the image sits in the frame: its zoom (1 covers the frame) and how far its centre moved. */
export type CropView = { zoom: number; x: number; y: number };

/** Where a drag last was, in the page's pixels. */
export type DragPoint = { x: number; y: number };

/** A crop's view and its handlers, as the crop hook gives them. */
export type CropControls = ReturnType<typeof useCropView>;

/** The crop's view, kept with the image it was made on. */
export type HeldView = { image: ImageBitmap | null; view: CropView };
