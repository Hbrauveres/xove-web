import { useState } from "react";
import { Icon } from "@shared/components/icon";
import { IconButton } from "@shared/components/icon-button";
import { Panel } from "@shared/components/panel";
import { Tabs } from "@shared/components/tabs";
import { PeopleList } from "../people-list";
import { CHAT_NOT_YET, FOLD_UP_SIZE } from "./constants/people-drawer.constants";
import { useDrawerEscape } from "./hooks/use-drawer-escape.hook";
import styles from "./people-drawer.component.module.css";
import type { DrawerTab, PeopleDrawerProps } from "./types/people-drawer.types";

/**
 * The people in this room, beside the stage: its header the People | Chat switch, with an up arrow
 * folding it back into the people button. Chat says it isn't available yet. Escape inside folds it.
 */
export function PeopleDrawer({ open, facts, onFold }: PeopleDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>("people");
  const onKeyDown = useDrawerEscape(onFold);
  const tabs = [
    { key: "people" as const, label: "People", count: facts.people.length },
    { key: "chat" as const, label: "Chat" },
  ];

  return (
    <Panel
      as="aside"
      className={styles.drawer}
      aria-label="People in this room"
      aria-hidden={!open || undefined}
      inert={!open}
      data-open={open || undefined}
      onKeyDown={onKeyDown}
    >
      <IconButton variant="close" className={styles.fold} aria-label="Fold the people" onClick={onFold}>
        <Icon name="fold-up" size={FOLD_UP_SIZE} />
      </IconButton>
      <Tabs
        tabs={tabs}
        chosen={tab}
        onChoose={setTab}
        look="pill"
        className={styles.tabs}
        panelsClassName={styles.panels}
        panelClassName={styles.panel}
        panel={(key) =>
          key === "people" ? <PeopleList facts={facts} /> : <p className={styles.chat}>{CHAT_NOT_YET}</p>
        }
      />
    </Panel>
  );
}
