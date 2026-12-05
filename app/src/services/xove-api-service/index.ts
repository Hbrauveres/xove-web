export { DEFAULT_ERROR_MESSAGE, GOOGLE_LOGIN_URL, SIGNED_OUT_STATUS } from "./constants/api.constants";
export type {
  AccessRequestView,
  LiveStream,
  Me,
  MemberView,
  RoomSeatsState,
  SeatStatus,
  SharingConnection,
  StreamKind,
  StreamMode,
  StreamQuality,
  StreamSettings,
  StreamsState,
  WatchingTarget,
} from "./types/api.types";
export type {
  Account,
  BannerColour,
  BannerColours,
  BannerLook,
  BannerShows,
  BannerType,
  ImageKind,
  MyProfile,
  Network,
  PersonResult,
  Profile,
  ProfileComment,
  ProfileComments,
  ProfileUpdate,
} from "./types/profile.types";
export type { PersonCode } from "./types/api.types";
export { ApiError, api } from "./xove-api.service";
export { apiErrorMessage } from "./utils/api-error-message.util";
