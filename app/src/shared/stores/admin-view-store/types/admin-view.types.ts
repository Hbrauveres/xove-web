/** The admin view as a component sees it: on only for an admin who chose it, and the switch. */
export type AdminView = { on: boolean; set: (on: boolean) => void };
