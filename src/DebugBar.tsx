import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { applyBodyPadding, clearBodyPadding } from "./bodyPadding";
import { DebugBarTabs } from "./DebugBarTabs";
import { useDebugBar } from "./DebugBarProvider";
import { getVisiblePanels, resolveActivePanelId } from "./getVisiblePanels";
import { formatShortcut } from "./shortcut";
import type {
  DebugBarClassNames,
  DebugBarComponents,
  DebugBarPanel,
  DebugBarPanelContext,
} from "./types";

const RESIZE_KEYBOARD_STEP_PX = 24;

const cn = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(" ");

export interface DebugBarProps {
  /**
   * Whether this viewer may see the bar. The host decides (for example "is a
   * staff member"). This only hides the UI: keep the real checks on your server.
   */
  canAccess: boolean;
  /** The tabs, in order. */
  panels: readonly DebugBarPanel[];
  /** Passed to each panel's `visible` check. */
  context?: DebugBarPanelContext;
  /** Heading at the top of the bar. Defaults to "Debug bar". */
  title?: ReactNode;
  /** Line under the heading. Defaults to the shortcut hint. */
  description?: ReactNode;
  /** Left offset (px or any CSS length) so the bar keeps clear of a sidebar. */
  insetLeft?: number | string | null;
  /** Pad the bottom of the page while the bar is open. Defaults to true. */
  reserveSpace?: boolean;
  /** Tab to open first. Defaults to the first visible panel. */
  defaultPanelId?: string;
  /** Called when the visible tab changes. */
  onPanelChange?: (id: string) => void;
  /**
   * The open panel, when the app controls it (for example a panel with a
   * button that jumps to another panel). Pair it with `onPanelChange`. When
   * the id is not visible, the first visible panel shows.
   */
  activePanelId?: string;
  /** `data-testid` on the bar's root. Defaults to `debug-bar`. */
  testId?: string;
  /** Render tabs and the close button with your own components. */
  components?: DebugBarComponents;
  /** Extra class names for each part. */
  classNames?: DebugBarClassNames;
  /** Stacking order. Defaults to 50. */
  zIndex?: number;
}

const DefaultCloseButton = ({ onClick, ...rest }: { onClick: () => void; "aria-label": string }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={rest["aria-label"]}
    className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
  >
    <span aria-hidden="true">✕</span>
  </button>
);

/**
 * A non-modal drawer fixed to the bottom of the window. Drag or arrow-key the
 * top edge to resize it; it remembers its height and open state (see
 * `DebugBarProvider`). Renders nothing when `canAccess` is false, when it is
 * closed, or outside a provider.
 */
export const DebugBar = ({
  canAccess,
  panels,
  context = {},
  title = "Debug bar",
  description,
  insetLeft = null,
  reserveSpace = true,
  defaultPanelId,
  activePanelId,
  onPanelChange,
  testId = "debug-bar",
  components,
  classNames,
  zIndex = 50,
}: DebugBarProps) => {
  const bar = useDebugBar();
  const [requestedId, setRequestedId] = useState<string | null>(defaultPanelId ?? null);
  const pointerIdRef = useRef<number | null>(null);
  const startYRef = useRef(0);
  const startHeightRef = useRef(0);

  const isOpen = Boolean(bar?.isOpen) && canAccess;
  const height = bar?.height ?? 0;
  const setHeight = bar?.setHeight;
  const shouldPad = isOpen && reserveSpace;

  useEffect(() => {
    if (!shouldPad) {
      clearBodyPadding();
      return;
    }
    applyBodyPadding(height);
    return clearBodyPadding;
  }, [shouldPad, height]);

  useEffect(
    () => () => {
      if (typeof document !== "undefined") document.body.style.userSelect = "";
    },
    []
  );

  const endResize = useCallback(() => {
    pointerIdRef.current = null;
    if (typeof document !== "undefined") document.body.style.userSelect = "";
  }, []);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!setHeight || !event.isPrimary) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    pointerIdRef.current = event.pointerId;
    startYRef.current = event.clientY;
    startHeightRef.current = height;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    document.body.style.userSelect = "none";
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!setHeight || pointerIdRef.current !== event.pointerId) return;
    setHeight(startHeightRef.current + (startYRef.current - event.clientY));
  };

  const onPointerEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (pointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    endResize();
  };

  const onResizeKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (!setHeight) return;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHeight(height + RESIZE_KEYBOARD_STEP_PX);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setHeight(height - RESIZE_KEYBOARD_STEP_PX);
    }
  };

  if (!bar || !isOpen) return null;

  const visible = getVisiblePanels(panels, context);
  const activeId = resolveActivePanelId(visible, activePanelId ?? requestedId);
  const CloseButton = components?.CloseButton ?? DefaultCloseButton;
  const left = insetLeft === null ? 0 : insetLeft;
  const hint =
    description ?? (bar.shortcut ? `Press ${formatShortcut(bar.shortcut)} to toggle.` : null);

  return (
    <section
      aria-label="Debug bar"
      data-testid={testId}
      className={cn(
        "fixed bottom-0 right-0 flex flex-col border-t bg-background text-foreground shadow-[0_-8px_24px_rgba(0,0,0,0.12)]",
        classNames?.root
      )}
      style={{ height, left, zIndex }}
    >
      <button
        type="button"
        aria-label="Resize debug bar"
        title="Drag, or use the up and down arrow keys, to resize"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onResizeKeyDown}
        className="absolute inset-x-0 -top-3 flex h-6 cursor-ns-resize touch-none select-none items-start justify-center border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="mt-2.5 block h-1.5 w-14 rounded-full bg-border" />
      </button>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4 pt-5">
        <header className={cn("flex items-start justify-between gap-3", classNames?.header)}>
          <div>
            <h2 className="text-base font-semibold">{title}</h2>
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
          </div>
          <CloseButton aria-label="Close debug bar" onClick={() => bar.setIsOpen(false)} />
        </header>
        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground">No debug tools are available here.</p>
        ) : (
          <DebugBarTabs
            panels={visible}
            activeId={activeId}
            onSelect={(id) => {
              setRequestedId(id);
              onPanelChange?.(id);
            }}
            components={components}
            className={classNames?.tabs}
            panelClassName={classNames?.panel}
          />
        )}
      </div>
    </section>
  );
};
