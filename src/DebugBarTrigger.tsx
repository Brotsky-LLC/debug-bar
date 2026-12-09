import type { ReactNode } from "react";
import { useDebugBar } from "./DebugBarProvider";
import { formatShortcut } from "./shortcut";

export interface DebugBarTriggerProps {
  /** Same access check as `<DebugBar canAccess>`; renders nothing when false. */
  canAccess: boolean;
  className?: string;
  /** Button content. Defaults to a small bug glyph. */
  children?: ReactNode;
}

/** A small button that opens the debug bar, for a footer or a toolbar. */
export const DebugBarTrigger = ({ canAccess, className, children }: DebugBarTriggerProps) => {
  const bar = useDebugBar();
  if (!canAccess || !bar) return null;
  const label = bar.shortcut ? `Open debug bar (${formatShortcut(bar.shortcut)})` : "Open debug bar";
  return (
    <button
      type="button"
      onClick={() => bar.setIsOpen(true)}
      aria-label={label}
      title={label}
      className={className ?? "text-xs text-muted-foreground hover:text-foreground"}
    >
      {children ?? <span aria-hidden="true">🐞</span>}
    </button>
  );
};
