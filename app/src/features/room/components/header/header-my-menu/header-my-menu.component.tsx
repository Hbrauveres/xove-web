import { PersonName } from "@shared/components/person-name";
import { Dropdown } from "@shared/components/dropdown";
import { Face } from "@shared/components/face";
import { MenuRow } from "@shared/components/menu-row";
import { PanelSection } from "@shared/components/panel-section";
import { PersonRow } from "@shared/components/person-row";
import { useOpenScreen } from "@shared/hooks/use-open-screen.hook";
import { HeaderMySwitches } from "../header-my-switches";
import { CONNECTION_WORDS } from "./constants/connection-words.constants";
import styles from "./header-my-menu.component.module.css";
import type { HeaderMyMenuProps } from "./types/header-my-menu.types";

/**
 * My menu: my name, role and connection; the switches (the ambilight and its brightness; the Admin
 * view, for admins); my profile; Admin for admins; Sign out. My profile and Admin open over the room,
 * closing the menu; on a screen alone there's no connection or ambilight, which are the room's.
 */
export function HeaderMyMenu(props: HeaderMyMenuProps) {
  const { open, anchor, onClose, me, isAdmin, connection, ambilight, onAmbilightChange, onSignOut } = props;
  const openScreen = useOpenScreen();
  const go = (path: string) => {
    onClose();
    openScreen(path);
  };

  return (
    <Dropdown open={open} label="Account" anchor={anchor} width={260} onClose={onClose}>
      <PanelSection className={styles.me}>
        <PersonRow
          className={styles.who}
          face={<Face name={me.name} hue={me.hue} photo={me.picture} size={40} />}
          name={<PersonName name={me.name} />}
          line={isAdmin ? "Admin" : "Member"}
        />
        {connection && (
          <div className={styles.status} data-state={connection}>
            <i aria-hidden="true" />
            {CONNECTION_WORDS[connection]}
          </div>
        )}
      </PanelSection>

      <HeaderMySwitches isAdmin={isAdmin} ambilight={ambilight} onAmbilightChange={onAmbilightChange} />

      <PanelSection className={styles.actions}>
        <MenuRow icon="person" label="Your profile" onPick={() => go(`/u/${me.id}`)} />
        {isAdmin && <MenuRow icon="shield" label="Admin" onPick={() => go("/admin")} />}
        <MenuRow icon="sign-out" label="Sign out" onPick={onSignOut} />
      </PanelSection>
    </Dropdown>
  );
}
