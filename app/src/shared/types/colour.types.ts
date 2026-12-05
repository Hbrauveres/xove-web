/** Three numbers: a colour's red, green and blue (0 to 255), or its coordinates in another space. */
export type Triple = readonly [number, number, number];

/** A colour's red, green and blue, 0 to 255. */
export type Rgb = Triple;

/** OKLCH: lightness 0 to 1, chroma (strength) from 0, hue in degrees; equal steps look equal to the eye. */
export type Oklch = Triple;

/** One row of a 3 × 3 matrix. */
export type MatrixRow = { readonly a: number; readonly b: number; readonly c: number };

/** A 3 × 3 matrix, row by row. */
export type Matrix = { readonly x: MatrixRow; readonly y: MatrixRow; readonly z: MatrixRow };
