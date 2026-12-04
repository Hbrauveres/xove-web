import type {
  AccessRequestView,
  Me,
  MemberView,
  PersonCode,
  Profile,
  SeatStatus,
  StreamKind,
  StreamSettings,
  StreamsState,
} from "@services/xove-api-service";

/** An image's address with its version, or null for the initial on the person's hue. */
type PictureUrl = string | null;

/** Everything this person may see now: first on every stream, and again when that changes. */
type Snapshot = {
  me: Me;
  /** Where I stand with the room; null with no seat and no place, or for someone who isn't a member. */
  seat: SeatStatus | null;
  /** The room as its members see it; null for someone who isn't a member. */
  room: StreamsState | null;
  /** The admin's lists; null for everyone else. */
  admin: { requests: AccessRequestView[]; members: MemberView[] } | null;
};

/** A stream as an event describes it: like the room's, without saying whose it is to me. */
type LiveStreamUpdate = {
  kind: StreamKind;
  code: PersonCode;
  name: string;
  picture: PictureUrl;
  since: string;
  settings: StreamSettings;
};

/** Where I stand, as an event says it: `out` is no seat and no place. */
export type SeatUpdate = SeatStatus | { status: "out" };

/** Every event the API sends on a tab's stream, by its name, with its data. */
export type XoveEvent =
  | { type: "snapshot"; data: Snapshot }
  | { type: "stream.updated"; data: LiveStreamUpdate }
  | { type: "stream.ended"; data: { code: PersonCode; kind: StreamKind } }
  | { type: "seats.updated"; data: { total: number; taken: number; waiting: number } }
  | { type: "watch.updated"; data: { code: PersonCode; sharerCode: PersonCode; kind: StreamKind } }
  | { type: "watch.cleared"; data: { code: PersonCode } }
  | { type: "person.arrived"; data: { code: PersonCode; name: string; picture: PictureUrl; since: string } }
  | { type: "person.left"; data: { code: PersonCode } }
  | { type: "person.changed"; data: { code: PersonCode; name: string; picture: PictureUrl } }
  | { type: "profile.changed"; data: { profile: Profile } }
  | { type: "comments.changed"; data: { code: PersonCode } }
  | {
      type: "comment.added";
      data: { code: PersonCode; by: PersonCode; name: string; picture: PictureUrl; at: string; reply: boolean };
    }
  | { type: "seat.updated"; data: SeatUpdate }
  | { type: "access.updated"; data: { status: Me["status"] } }
  | { type: "access.requested"; data: { request: AccessRequestView } }
  | { type: "access.decided"; data: { code: PersonCode } }
  | { type: "member.added"; data: { member: MemberView } }
  | { type: "member.removed"; data: { code: PersonCode } };

/** One kind of event. */
export type XoveEventType = XoveEvent["type"];
