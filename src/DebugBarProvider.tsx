import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { clearBodyPadding } from "./bodyPadding";
import { clampHeight, defaultHeight, parseStoredHeight } from "./height";
import { matchesShortcut, type Shortcut } from "./shortcut";

export interface DebugBarState {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggle: () => void;
  height: number;
  setHeight: (height: number) => void;
  /** The keyboard shortcut that toggles the bar, or null when disabled. */
  shortcut: Shortcut | null;
}

const DebugBarContext = createContext<DebugBarState | null>(null);

/** The bar's open state and height, or null outside a `DebugBarProvider`. */
export const useDebugBar = (): DebugBarState | null => useContext(DebugBarContext);

export interface DebugBarProviderProps {
  children: ReactNode;
  /** Prefix for the local storage keys. Defaults to "debug-bar". */
  storageKey?: string;
  /** Shortcut that toggles the bar. Defaults to "ctrl+shift+d"; null turns it off. */
  shortcut?: Shortcut | null;
  /**
   * When false, the shortcut does nothing. Pass the same access check you give
   * `<DebugBar canAccess>` so other people's key presses are left alone.
   */
  shortcutEnabled?: boolean;
  /**
   * Exact localStorage keys for the open state and the height, when an app
   * already stores them under its own names (so moving to this package keeps
   * everyone's saved state). Each defaults to `${storageKey}:open` /
   * `${storageKey}:height`.
   */
  storageKeys?: { open?: string; height?: string };
}

const read = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be full or blocked; the bar still works for this page view.
  }
};

/**
 * Holds the bar's open state and height and saves both to local storage.
 * Saved values load after mount, so server and client render the same HTML.
 */
export const DebugBarProvider = ({
  children,
  storageKey = "debug-bar",
  shortcut = "ctrl+shift+d",
  shortcutEnabled = true,
  storageKeys,
}: DebugBarProviderProps) => {
  const openKey = storageKeys?.open ?? `${storageKey}:open`;
  const heightKey = storageKeys?.height ?? `${storageKey}:height`;
  const [isOpen, setIsOpenState] = useState(false);
  const [height, setHeightState] = useState(() => defaultHeight());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (read(openKey) === "true") setIsOpenState(true);
    const stored = parseStoredHeight(read(heightKey));
    if (stored !== null) setHeightState(clampHeight(stored));
    setLoaded(true);
  }, [openKey, heightKey]);

  const setIsOpen = useCallback(
    (open: boolean) => {
      if (!open) clearBodyPadding();
      setIsOpenState(open);
      if (loaded) write(openKey, String(open));
    },
    [loaded, openKey]
  );

  const toggle = useCallback(() => {
    setIsOpenState((previous) => {
      const next = !previous;
      if (!next) clearBodyPadding();
      if (loaded) write(openKey, String(next));
      return next;
    });
  }, [loaded, openKey]);

  const setHeight = useCallback(
    (next: number) => {
      const clamped = clampHeight(next);
      setHeightState(clamped);
      if (loaded) write(heightKey, String(clamped));
    },
    [loaded, heightKey]
  );

  useEffect(() => {
    if (!shortcut || !shortcutEnabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (matchesShortcut(event, shortcut)) {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shortcut, shortcutEnabled, toggle]);

  useEffect(() => {
    if (!loaded) return;
    const onResize = () => setHeightState((previous) => clampHeight(previous));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [loaded]);

  const value = useMemo<DebugBarState>(
    () => ({ isOpen, setIsOpen, toggle, height, setHeight, shortcut: shortcutEnabled ? shortcut : null }),
    [isOpen, setIsOpen, toggle, height, setHeight, shortcut, shortcutEnabled]
  );

  return <DebugBarContext.Provider value={value}>{children}</DebugBarContext.Provider>;
};
