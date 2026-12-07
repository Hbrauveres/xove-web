import { PanelSection } from "@shared/components/panel-section";
import { Slider } from "@shared/components/slider";
import { Switch } from "@shared/components/switch";
import { useAdminView } from "@shared/stores/admin-view-store";
import { BRIGHTNESS_MAX, BRIGHTNESS_MIN, BRIGHTNESS_STEP } from "./constants/ambilight-slider.constants";
import styles from "./header-my-switches.component.module.css";
import type { HeaderMySwitchesProps } from "./types/header-my-switches.types";

/**
 * My menu's switches, for ways of seeing: for admins, the Admin view first, which shows what only admins see; then
 * the ambilight (the room's, so not on a screen alone), its brightness last, under its own switch.
 */
export function HeaderMySwitches({ isAdmin, ambilight, onAmbilightChange }: HeaderMySwitchesProps) {
  const adminView = useAdminView();
  const light = ambilight && onAmbilightChange;
  if (!light && !isAdmin) return null;

  return (
    <PanelSection className={styles.switches}>
      {isAdmin && (
        <Switch label="Admin view" checked={adminView.chosen} onToggle={() => adminView.set(!adminView.chosen)} />
      )}
      {light && (
        <>
          <Switch
            label="Ambilight"
            checked={ambilight.on}
            onToggle={() => onAmbilightChange({ ...ambilight, on: !ambilight.on })}
          />
          <Slider
            className={styles.slider}
            min={BRIGHTNESS_MIN}
            max={BRIGHTNESS_MAX}
            step={BRIGHTNESS_STEP}
            aria-label="Ambilight brightness"
            value={ambilight.brightness}
            disabled={!ambilight.on}
            onChange={(e) => onAmbilightChange({ ...ambilight, brightness: Number(e.target.value) })}
          />
        </>
      )}
    </PanelSection>
  );
}
