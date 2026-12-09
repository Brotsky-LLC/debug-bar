/** A keyboard shortcut such as "ctrl+shift+d" or "meta+k". */
export type Shortcut = string;

interface KeyLike {
  key: string;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  metaKey: boolean;
}

/** True when the key event matches the shortcut (modifiers must match exactly). */
export const matchesShortcut = (event: KeyLike, shortcut: Shortcut): boolean => {
  const parts = shortcut.toLowerCase().split("+").map((part) => part.trim());
  const key = parts[parts.length - 1];
  const mods = new Set(parts.slice(0, -1));
  return (
    event.key.toLowerCase() === key &&
    event.ctrlKey === mods.has("ctrl") &&
    event.shiftKey === mods.has("shift") &&
    event.altKey === mods.has("alt") &&
    event.metaKey === (mods.has("meta") || mods.has("cmd"))
  );
};

/** Human label for a shortcut, e.g. "Ctrl+Shift+D". */
export const formatShortcut = (shortcut: Shortcut): string =>
  shortcut
    .split("+")
    .map((part) => {
      const p = part.trim();
      if (p.length === 1) return p.toUpperCase();
      return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
    })
    .join("+");
