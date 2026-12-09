/** The API's rules for a profile (`NameRules`), shown before saving; the API checks them again. */
export const NAME_MIN = 2;
export const NAME_MAX = 32;
export const ABOUT_MAX = 160;
export const HANDLE_MAX = 64;
export const LINK_MAX = 512;
/** The most accounts a profile holds; the popup shows the first 5. */
export const ACCOUNTS_MAX = 8;
export const POPUP_ACCOUNTS = 5;
/** How many accounts it takes to have an order to change. */
export const ORDER_MIN = 2;
/** How many renames, in how long. */
export const RENAMES = 3;
export const RENAME_MINUTES = 30;

/** The code points a character may take at most (an emoji such as 👩‍💻 is 3): what the API keeps. */
export const CODE_POINTS_PER_CHARACTER = 4;
