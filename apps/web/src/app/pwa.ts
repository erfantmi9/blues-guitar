/**
 * Service worker + install state for the UI. Production only (no service worker in dev).
 *
 * Update policy ("prompt"): a new version waits until the learner presses «بارگذاری مجدد». The page
 * never reloads on its own: if another tab activates the new version, this tab only shows the toast.
 * The button is disabled while practice is running (lib/activity), so an update never cuts a session.
 */
import { useSyncExternalStore } from "react";
import { registerSW } from "virtual:pwa-register";
import { isIosSafari, isStandaloneDisplay } from "./installEnv";

/** The install prompt event (Chromium only; not in the TS DOM types) */
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export type PwaState = {
  /** A new version is ready (waiting, or already active from another tab); needs a reload */
  needRefresh: boolean;
  /** The learner closed the update toast (the update is still pending; settings and error pages can apply it) */
  updateToastHidden: boolean;
  /** First install finished: everything is cached for offline use (one-time message) */
  offlineReady: boolean;
  /** Chromium offered an install prompt */
  canInstall: boolean;
  /** Running as an installed app (standalone) */
  standalone: boolean;
  /** iPhone/iPad Safari: no prompt event, show the "Add to Home Screen" hint instead */
  iosSafari: boolean;
  /** A service worker is registered (production build with support) */
  supported: boolean;
};

let state: PwaState = { needRefresh: false, updateToastHidden: false, offlineReady: false, canInstall: false, standalone: false, iosSafari: false, supported: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<PwaState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

let updateSW: ((reloadPage?: boolean) => Promise<void>) | null = null;
let registration: ServiceWorkerRegistration | undefined;
let installEvent: InstallPromptEvent | null = null;
/** This tab asked for the update (the learner pressed the button) */
let requestedUpdate = false;
let started = false;

/** Call once, before the app renders (the install prompt event can fire very early) */
export function initPwa(): void {
  if (started || typeof window === "undefined") return;
  started = true;

  const standaloneQuery = window.matchMedia?.("(display-mode: standalone)");
  const readStandalone = () =>
    isStandaloneDisplay(!!standaloneQuery?.matches, (navigator as Navigator & { standalone?: boolean }).standalone);
  set({ standalone: readStandalone(), iosSafari: isIosSafari(navigator.userAgent, navigator.maxTouchPoints ?? 0) });
  standaloneQuery?.addEventListener?.("change", () => set({ standalone: readStandalone() }));

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); // no automatic mini-infobar: install only from our button
    installEvent = e as InstallPromptEvent;
    set({ canInstall: true });
  });
  window.addEventListener("appinstalled", () => {
    installEvent = null;
    set({ canInstall: false, standalone: true });
  });

  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh: () => set({ needRefresh: true, updateToastHidden: false }),
    onOfflineReady: () => set({ offlineReady: true }),
    // The new version took control. Reload only if this tab asked; otherwise just offer it.
    onNeedReload: () => (requestedUpdate ? window.location.reload() : set({ needRefresh: true, updateToastHidden: false })),
    onRegisteredSW: (_url, reg) => {
      registration = reg;
      set({ supported: true });
    },
  });
}

/** Load the new version (the learner pressed the button; the caller checks that nothing is playing) */
export function applyUpdate(): void {
  if (registration?.waiting && updateSW) {
    requestedUpdate = true;
    void updateSW(true);
    // Safety net: if the new worker doesn't report control in time, reload anyway (the learner asked)
    window.setTimeout(() => window.location.reload(), 4000);
  } else {
    window.location.reload();
  }
}

/** «بارگذاری مجدد» everywhere (error pages too): activates a waiting version if there is one */
export function reloadApp(): void {
  if (state.needRefresh) applyUpdate();
  else window.location.reload();
}

export type UpdateCheck = "found" | "none" | "unavailable" | "error";

/** «بررسی نسخه‌ی جدید» in settings */
export async function checkForUpdate(): Promise<UpdateCheck> {
  if (!registration) return "unavailable";
  try {
    await registration.update();
    return registration.installing || registration.waiting ? "found" : "none";
  } catch {
    return "error";
  }
}

/** «نصب برنامه» (Chromium): shows the browser's own install dialog */
export async function promptInstall(): Promise<boolean> {
  const e = installEvent;
  if (!e) return false;
  installEvent = null;
  set({ canInstall: false });
  await e.prompt();
  const { outcome } = await e.userChoice;
  return outcome === "accepted";
}

export const dismissOfflineReady = () => set({ offlineReady: false });
export const hideUpdateToast = () => set({ updateToastHidden: true });

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const server: PwaState = state;
export const usePwa = (): PwaState => useSyncExternalStore(subscribe, () => state, () => server);
