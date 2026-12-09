/** Smallest height the bar can be resized to, in pixels. */
export const DEBUG_BAR_MIN_HEIGHT_PX = 200;
/** Largest height as a share of the window height. */
export const DEBUG_BAR_MAX_HEIGHT_RATIO = 0.9;
/** Starting height as a share of the window height. */
export const DEBUG_BAR_DEFAULT_HEIGHT_RATIO = 0.4;

const FALLBACK_WINDOW_HEIGHT_PX = 1000;

const windowHeight = (): number =>
  typeof window === "undefined" ? FALLBACK_WINDOW_HEIGHT_PX : window.innerHeight;

/** Keeps a height between the minimum and 90% of the window. */
export const clampHeight = (height: number, viewportHeight = windowHeight()): number =>
  Math.max(
    DEBUG_BAR_MIN_HEIGHT_PX,
    Math.min(Math.floor(viewportHeight * DEBUG_BAR_MAX_HEIGHT_RATIO), Math.round(height))
  );

/** Default height for a window. */
export const defaultHeight = (viewportHeight = windowHeight()): number =>
  clampHeight(viewportHeight * DEBUG_BAR_DEFAULT_HEIGHT_RATIO, viewportHeight);

/** Reads a stored height; null when missing or not a finite number. */
export const parseStoredHeight = (stored: string | null): number | null => {
  if (!stored) return null;
  const parsed = Number(stored);
  return Number.isFinite(parsed) ? parsed : null;
};
