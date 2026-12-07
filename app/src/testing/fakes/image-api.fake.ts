import type { ImageCrop, ImageKind, RecentImage } from "@services/xove-api-service";
import { MY_CODE } from "../factories/person-code.factory";

type Reply = { status: number; body?: unknown };

/** My originals, newest first, and how many were ever made (for their codes). */
export type FakeOriginals = Record<ImageKind, RecentImage[]> & { made: number };

/** What an image call did: an answer of its own, or today's image of that kind changed to this address. */
type ImageChange = { answer: Reply } | { answer?: undefined; kind: ImageKind; address: string | null };

const SIZE: Record<ImageKind, { width: number; height: number }> = {
  picture: { width: 512, height: 512 },
  banner: { width: 1500, height: 500 },
};
const RECENT = 6;
const notFound: Reply = { status: 404, body: { status: 404, detail: "No such image" } };

/** The fake's form fields as a crop, or none when they're not all there. */
function cropOf(body: Record<string, unknown>): ImageCrop | null {
  const [x, y, w, h] = ["x", "y", "w", "h"].map((k) => Number(body[k]));
  return [x, y, w, h].every((n) => Number.isFinite(n)) ? { x: x!, y: y!, w: w!, h: h! } : null;
}

/** One of them first, marked in use, and the list kept to six. */
function putFirst(originals: FakeOriginals, kind: ImageKind, chosen: RecentImage) {
  const rest = originals[kind].filter((o) => o.code !== chosen.code).map((o) => ({ ...o, inUse: false }));
  originals[kind] = [{ ...chosen, inUse: true }, ...rest].slice(0, RECENT);
}

/**
 * The image endpoints, as the API answers them: an upload keeps its photo as an original (in a browser, at an
 * address of its own, so it shows), the recent list, a new crop of one, forgetting one, and removing today's image.
 */
export function imageRoute(originals: FakeOriginals, method: string, path: string, body: unknown): ImageChange | null {
  const fields = (body ?? {}) as Record<string, unknown>;
  const image = path.match(/^\/api\/me\/(picture|banner)$/);
  if (image && method === "PUT") {
    const kind = image[1] as ImageKind;
    const file = fields.file;
    const kept = file instanceof Blob && typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : null;
    const address = kept ?? `/api/people/${MY_CODE}/${kind}?v=${originals.made + 1}`;
    const crop = cropOf(fields) ?? { x: 0, y: 0, w: SIZE[kind].width, h: SIZE[kind].height };
    originals.made += 1;
    const code = `F${String(originals.made).padStart(7, "0")}`;
    const size = { width: crop.x + crop.w, height: crop.y + crop.h };
    putFirst(originals, kind, { code, ...size, crop, inUse: true, original: address, cut: address });
    return { kind, address };
  }
  if (image && method === "DELETE") {
    const kind = image[1] as ImageKind;
    originals[kind] = originals[kind].map((o) => ({ ...o, inUse: false }));
    return { kind, address: null };
  }
  const recent = path.match(/^\/api\/me\/(picture|banner)\/recent$/);
  if (recent && method === "GET") return { answer: { status: 200, body: originals[recent[1] as ImageKind] } };
  const recrop = path.match(/^\/api\/me\/(picture|banner)\/crop$/);
  if (recrop && method === "PUT") {
    const kind = recrop[1] as ImageKind;
    const chosen = originals[kind].find((o) => o.code === fields.original);
    const crop = cropOf(fields);
    if (!chosen) return { answer: notFound };
    if (!crop) return { answer: { status: 400, body: { status: 400, detail: "Say where to cut it." } } };
    putFirst(originals, kind, { ...chosen, crop });
    return { kind, address: `${chosen.original}#${crop.x},${crop.y},${crop.w}` };
  }
  const forget = path.match(/^\/api\/me\/(picture|banner)\/originals\/(\w+)$/);
  if (forget && method === "DELETE") {
    const kind = forget[1] as ImageKind;
    const found = originals[kind].find((o) => o.code === forget[2]);
    if (!found) return { answer: notFound };
    if (found.inUse)
      return { answer: { status: 409, body: { status: 409, detail: "That image is in use: remove it first." } } };
    originals[kind] = originals[kind].filter((o) => o.code !== found.code);
    return { answer: { status: 204 } };
  }
  return null;
}
