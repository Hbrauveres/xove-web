import { apiSettings } from "./utils/api-settings.util";
import type {
  AccessRequestView,
  LiveKitAccess,
  Me,
  MemberView,
  PersonCode,
  SeatStatus,
  SharingConnection,
  StreamKind,
  StreamSettings,
  StreamsState,
  WatchingTarget,
} from "./types/api.types";
import type {
  BannerLook,
  ImageCrop,
  ImageKind,
  MyProfile,
  PersonResult,
  Profile,
  ProfileComments,
  ProfileUpdate,
  RecentImage,
} from "./types/profile.types";
import { DEFAULT_ERROR_MESSAGE, FALLBACK_MESSAGES } from "./constants/api.constants";
import { csrfTokenFrom } from "./utils/csrf-token.util";
import { imageForm } from "./utils/image-form.util";
import { requestHeaders } from "./utils/request-headers.util";
import type { RequestOptions } from "./types/request-options.types";

/** An error the API answered with. `message` is safe to show to the user. */
export class ApiError extends Error {
  readonly status: number;
  /** Why, when the API says (e.g. "full" when every stream place is taken). */
  readonly reason: string | undefined;

  constructor(status: number, message: string, reason?: string) {
    super(message);
    this.status = status;
    this.reason = reason;
  }
}

/** Talks to the API: every call, its headers and its errors. `api` is the one instance. */
class ApiClient {
  /** Who is signed in; `signal` lets the caller give up waiting. */
  readonly me = (signal?: AbortSignal) => this.#request<Me>("GET", "/api/me", undefined, { signal });
  readonly logout = () => this.#request<void>("POST", "/api/auth/logout");
  /** "Continue as …" on "Is this you?": go in without being asked again. */
  readonly confirmMe = () => this.#request<void>("POST", "/api/me/confirm");
  /** "Set up your profile"'s Continue: the name I'll be called by (free, once). */
  readonly setUpMe = (name: string) => this.#request<void>("POST", "/api/me/set-up", { name });
  readonly requestAccess = (message: string) =>
    this.#request<void>("POST", "/api/access-requests", { message: message.trim() || null });

  readonly streams = {
    start: (kind: StreamKind, connection: SharingConnection, settings: StreamSettings) =>
      this.#request<StreamsState>("POST", "/api/streams", { kind, ...connection, ...apiSettings(settings) }),
    settings: (kind: StreamKind, settings: StreamSettings) =>
      this.#request<StreamsState>("POST", `/api/streams/${kind}/settings`, apiSettings(settings)),
    stop: (kind: StreamKind) => this.#request<StreamsState>("POST", `/api/streams/${kind}/stop`),
    /** What's on my stage: someone's screen or camera, or null for an empty stage. */
    watching: (target: WatchingTarget) => this.#request<void>("PUT", "/api/streams/watching", target ?? {}),
  };

  readonly room = {
    /**
     * Asks for a seat, or a place in the queue. A page already connected to LiveKit says on
     * which connection: after an API restart, that confirms its seat.
     */
    enter: (participantSid?: string) =>
      this.#request<SeatStatus>("POST", "/api/room/enter", participantSid ? { participantSid } : undefined),
    /** Takes the seat held for me. */
    accept: () => this.#request<SeatStatus>("POST", "/api/room/accept"),
    /** Leaves the queue, or turns the seat down. */
    cancel: () => this.#request<void>("POST", "/api/room/cancel"),
  };

  /** Members, by code or by name. */
  readonly people = {
    /** A whole code, or a name from 2 characters; 20 at most. */
    find: (text: string, signal?: AbortSignal) =>
      this.#request<PersonResult[]>("GET", `/api/people?q=${encodeURIComponent(text)}`, undefined, { signal }),
    profile: (code: PersonCode) => this.#request<Profile>("GET", `/api/people/${encodeURIComponent(code)}`),
  };

  /** Comments on members' profiles. */
  readonly comments = {
    of: (code: PersonCode) => this.#request<ProfileComments>("GET", `/api/people/${encodeURIComponent(code)}/comments`),
    /** A comment, or with `replyTo` a reply to the comment of that code. */
    add: (code: PersonCode, text: string, replyTo?: string) =>
      this.#request<ProfileComments>("POST", `/api/people/${encodeURIComponent(code)}/comments`, {
        text,
        replyTo: replyTo ?? null,
      }),
    remove: (comment: string) => this.#request<void>("DELETE", `/api/comments/${encodeURIComponent(comment)}`),
    /** My profile's: off hides them from everyone, on brings them back. */
    turn: (on: boolean) => this.#request<ProfileComments>("PUT", "/api/me/comments", { on }),
  };

  /** My own profile: only I change it. */
  readonly myProfile = {
    current: () => this.#request<MyProfile>("GET", "/api/me/profile"),
    save: (update: ProfileUpdate) => this.#request<MyProfile>("PUT", "/api/me/profile", update),
    hideName: (name: string) => this.#request<MyProfile>("POST", "/api/me/previous-names/hide", { name }),
    hideAllNames: () => this.#request<MyProfile>("POST", "/api/me/previous-names/hide-all"),
    /**
     * A photo, kept by the API as the image's original, with the part to cut from it in its pixels; without a crop,
     * the image already at the kind's size.
     */
    uploadImage: (kind: ImageKind, image: Blob, crop?: ImageCrop) =>
      this.#request<MyProfile>("PUT", `/api/me/${kind}`, imageForm(kind, image, crop)),
    /** My originals of that kind, newest first, the one in use marked. */
    recentImages: (kind: ImageKind) => this.#request<RecentImage[]>("GET", `/api/me/${kind}/recent`),
    /** Today's image cut again from one of my originals: adjusted, or a recent one used again. */
    cropImage: (kind: ImageKind, original: string, crop: ImageCrop) =>
      this.#request<MyProfile>("PUT", `/api/me/${kind}/crop`, { original, ...crop }),
    /** Forgets one of my originals for good. */
    forgetImage: (kind: ImageKind, code: string) =>
      this.#request<void>("DELETE", `/api/me/${kind}/originals/${encodeURIComponent(code)}`),
    removeImage: (kind: ImageKind) => this.#request<MyProfile>("DELETE", `/api/me/${kind}`),
    /** What my banner shows, the picture or the colours, and the colours kept for it. */
    saveBannerLook: (look: BannerLook) => this.#request<MyProfile>("PUT", "/api/me/banner-look", look),
  };

  readonly liveKitToken = () => this.#request<LiveKitAccess>("POST", "/api/livekit/token");

  readonly admin = {
    pendingRequests: () => this.#request<AccessRequestView[]>("GET", "/api/admin/access-requests"),
    approve: (code: PersonCode) => this.#request<void>("POST", `/api/admin/access-requests/${code}/approve`),
    decline: (code: PersonCode) => this.#request<void>("POST", `/api/admin/access-requests/${code}/decline`),
    members: () => this.#request<MemberView[]>("GET", "/api/admin/members"),
    removeMember: (code: PersonCode) => this.#request<void>("DELETE", `/api/admin/members/${code}`),
  };

  /**
   * `signal`: the caller can give up waiting. An empty answer reads as null.
   */
  async #request<T>(method: string, path: string, body?: unknown, { signal }: RequestOptions = {}): Promise<T> {
    const token = method === "GET" ? undefined : this.#csrfToken();
    // A form (an image) sets its own type, with the boundary between its parts.
    const form = body instanceof FormData;
    const init: RequestInit = {
      method,
      headers: requestHeaders(body !== undefined && !form, token),
      credentials: "same-origin",
    };
    if (body !== undefined) init.body = form ? body : JSON.stringify(body);
    if (signal) init.signal = signal;
    const response = await fetch(path, init);
    if (!response.ok) throw await this.#errorFrom(response);
    return JSON.parse((await response.text()) || "null");
  }

  /** The API answers errors as RFC 9457 problem details: { status, title, detail, reason }. */
  async #errorFrom(response: Response): Promise<ApiError> {
    let message = FALLBACK_MESSAGES[response.status] ?? DEFAULT_ERROR_MESSAGE;
    let reason: string | undefined;
    try {
      const data = await response.json();
      if (typeof data?.detail === "string" && data.detail.length > 0) message = data.detail;
      if (typeof data?.reason === "string") reason = data.reason;
    } catch {
      // empty or non-JSON body: keep the fallback message
    }
    return new ApiError(response.status, message, reason);
  }

  /** Spring puts the CSRF token in a readable cookie; every non-GET request must echo it back. */
  #csrfToken(): string | undefined {
    return csrfTokenFrom(document.cookie);
  }
}

export const api = new ApiClient();
