import type { PixelSize } from "@services/image-service";
import type { CropView } from "../../../types/crop.types";

/** Where the kept part is: the photo, the frame it's cut to, its view, and the overview's box it's drawn in. */
export type OverviewPlace = { image: PixelSize; frame: PixelSize; view: CropView; box: PixelSize };
