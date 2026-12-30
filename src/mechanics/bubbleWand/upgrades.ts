export const FRIENDS_NOTICE_AT = 10n;

/** The bottle's own wand holds one blow. The one your friends bring holds five. */
export const blowsPerDip = (bubblesBlown: bigint) => bubblesBlown >= FRIENDS_NOTICE_AT ? 5 : 1;
