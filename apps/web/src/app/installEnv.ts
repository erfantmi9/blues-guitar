/** Where are we running? Pure checks (inputs passed in) so they are unit-tested. */

/** Already installed / opened as an app (no browser UI) */
export function isStandaloneDisplay(matchesStandalone: boolean, navigatorStandalone: unknown): boolean {
  return matchesStandalone || navigatorStandalone === true;
}

/**
 * iPhone / iPad Safari, which has no install prompt event: show the "Share → Add to Home Screen" hint.
 * iPadOS reports itself as a Mac, so a touch-capable "Macintosh" counts as iPad. Other iOS browsers
 * (CriOS, FxiOS, EdgiOS…) can't add to the home screen the same way, so they don't get the hint.
 */
export function isIosSafari(userAgent: string, maxTouchPoints: number): boolean {
  const ios = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
  const otherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(userAgent);
  return ios && /Safari\//.test(userAgent) && !otherBrowser;
}
