import { useCallback, useMemo } from "react";
import type { SharingConnection, StreamKind, StreamSettings } from "@services/xove-api-service";
import { useCameraPreview } from "./use-camera-preview.hook";
import { useCameraSwitch } from "./use-camera-switch.hook";
import { useChangeWindow } from "./use-change-window.hook";
import { useMyStreams } from "./use-my-streams.hook";
import type { RememberedCamera } from "../types/remembered-camera.types";
import type { RoomStoreValue } from "../types/room-store.types";
import { useStreamSettings } from "./use-stream-settings.hook";

/**
 * Everything about what I send, put together: my streams and their settings, the camera's preview
 * and switch, and changing the window. Its `queue` is what keeping in step with the API needs.
 */
export function useMySending(room: RoomStoreValue, camera: RememberedCamera, myLive: Record<StreamKind, boolean>) {
  const { store, model, video } = room;
  const settings = useStreamSettings({
    live: myLive,
    publishing: video.publishing,
    applySettings: store.video.applySettings,
    changeAtApi: store.changeStreamSettings,
    register: useCallback(
      async (kind: StreamKind, connection: SharingConnection, settings: StreamSettings) =>
        (await store.startStream(kind, connection, settings)) === "ok",
      [store],
    ),
    cardGaveUp: video.cardGaveUp,
  });
  const preview = useCameraPreview({
    capture: camera.capture,
    discard: store.video.discardCapture,
    camera: settings.prefs.camera,
    cameraSent: video.publishing.camera,
  });
  const pickCamera = useCameraSwitch({
    pickOnVideo: camera.pickCamera,
    camera: settings.prefs.camera,
    restartPreview: preview.restart,
  });
  const streams = useMyStreams({
    store,
    video: store.video,
    capture: camera.capture,
    prefs: settings.prefs,
    queue: settings.queue,
    takePreview: preview.takePreview,
    mine: model.mine,
  });
  const windowChange = useChangeWindow({
    changeScreen: store.video.changeScreen,
    screen: settings.prefs.screen,
    onSound: streams.onScreenSound,
  });

  return useMemo(
    () => ({
      prefs: settings.prefs,
      setPrefs: settings.setPrefs,
      start: streams.start,
      stop: streams.stop,
      changeScreen: windowChange.changeScreen,
      pickCamera,
      cameraPreview: preview.cameraPreview,
      previewCamera: preview.previewCamera,
      queue: settings.queue,
      // Only while my screen is actually going out.
      noSound: streams.noSound && myLive.screen && video.publishing.screen,
      busy: model.streamsBusy || streams.busy || windowChange.changing,
    }),
    [settings, streams, windowChange, pickCamera, preview, myLive.screen, video.publishing.screen, model.streamsBusy],
  );
}
