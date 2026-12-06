/**
 * The admin view as a component sees it: `on` only for a signed-in admin who chose it (what shows an
 * admin's extras goes by this); `chosen`, where the switch stands in this browser; and the switch.
 */
export type AdminView = { on: boolean; chosen: boolean; set: (on: boolean) => void };
