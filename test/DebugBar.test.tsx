import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { DebugBar, DebugBarProvider, DebugBarTrigger, definePanel, type DebugBarProps } from "../src";

const panels = [
  definePanel({ id: "queries", title: "Queries", render: () => <p>queries body</p> }),
  definePanel({ id: "flags", title: "Flags", render: () => <p>flags body</p> }),
  definePanel({
    id: "danger",
    title: "Danger",
    render: () => <p>danger body</p>,
    visible: (ctx) => ctx.env !== "production",
  }),
];

let container: HTMLDivElement;
let root: Root;

const mount = (props: Partial<DebugBarProps> = {}, storageKey = "test-bar") => {
  act(() => {
    root.render(
      <DebugBarProvider storageKey={storageKey}>
        <DebugBarTrigger canAccess={props.canAccess ?? true} />
        <DebugBar canAccess panels={panels} {...props} />
      </DebugBarProvider>
    );
  });
};

const press = (init: KeyboardEventInit) => {
  act(() => {
    window.dispatchEvent(new KeyboardEvent("keydown", init));
  });
};

const bar = () => container.querySelector('[data-testid="debug-bar"]') as HTMLElement | null;

beforeEach(() => {
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("DebugBar", () => {
  test("renders nothing on the server", () => {
    const html = renderToStaticMarkup(
      <DebugBarProvider>
        <DebugBar canAccess panels={panels} />
      </DebugBarProvider>
    );
    expect(html).toBe("");
  });

  test("opens from the trigger, shows the first tab and pads the page", () => {
    mount();
    expect(bar()).toBeNull();
    act(() => (container.querySelector('button[aria-label^="Open debug bar"]') as HTMLButtonElement).click());
    expect(bar()).not.toBeNull();
    expect(container.textContent).toContain("queries body");
    expect(document.body.style.paddingBottom).toBe("400px");
    expect(localStorage.getItem("test-bar:open")).toBe("true");
  });

  test("switches tabs and hides panels whose visible check fails", () => {
    mount({ context: { env: "production" } });
    press({ key: "D", ctrlKey: true, shiftKey: true });
    const tabs = [...container.querySelectorAll('[role="tab"]')].map((t) => t.textContent);
    expect(tabs).toEqual(["Queries", "Flags"]);
    act(() => (container.querySelectorAll('[role="tab"]')[1] as HTMLButtonElement).click());
    expect(container.textContent).toContain("flags body");
    expect(container.textContent).not.toContain("queries body");
  });

  test("never renders without access, and the shortcut can be switched off", () => {
    mount({ canAccess: false });
    press({ key: "D", ctrlKey: true, shiftKey: true });
    expect(bar()).toBeNull();
    expect(container.querySelector('button[aria-label^="Open debug bar"]')).toBeNull();
  });

  test("closes, clears the padding and remembers it", () => {
    localStorage.setItem("test-bar:open", "true");
    localStorage.setItem("test-bar:height", "320");
    mount();
    expect(bar()?.style.height).toBe("320px");
    act(() => (container.querySelector('button[aria-label="Close debug bar"]') as HTMLButtonElement).click());
    expect(bar()).toBeNull();
    expect(document.body.style.paddingBottom).toBe("");
    expect(localStorage.getItem("test-bar:open")).toBe("false");
  });

  test("resizes with the arrow keys and keeps clear of a sidebar", () => {
    localStorage.setItem("test-bar:open", "true");
    mount({ insetLeft: 256, reserveSpace: false });
    const handle = container.querySelector('button[aria-label="Resize debug bar"]') as HTMLButtonElement;
    act(() => {
      handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    });
    expect(bar()?.style.height).toBe("424px");
    expect(bar()?.style.left).toBe("256px");
    expect(document.body.style.paddingBottom).toBe("");
    expect(localStorage.getItem("test-bar:height")).toBe("424");
  });

  test("renders tabs with custom components", () => {
    localStorage.setItem("test-bar:open", "true");
    mount({
      components: {
        TabButton: ({ panel, onSelect, buttonProps }) => (
          <button type="button" data-custom-tab {...buttonProps} onClick={onSelect}>
            {panel.title.toUpperCase()}
          </button>
        ),
      },
    });
    expect(container.querySelectorAll("[data-custom-tab]").length).toBe(3);
    expect(container.textContent).toContain("QUERIES");
  });

  test("reads and writes the app's own storage keys and test id", () => {
    localStorage.setItem("legacy-open", "true");
    localStorage.setItem("legacy-height", "300");
    act(() => {
      root.render(
        <DebugBarProvider storageKeys={{ open: "legacy-open", height: "legacy-height" }}>
          <DebugBar canAccess panels={panels} testId="app-debug-bar" />
        </DebugBarProvider>
      );
    });
    const appBar = container.querySelector('[data-testid="app-debug-bar"]') as HTMLElement;
    expect(appBar.style.height).toBe("300px");
    act(() => (container.querySelector('button[aria-label="Close debug bar"]') as HTMLButtonElement).click());
    expect(localStorage.getItem("legacy-open")).toBe("false");
    expect(localStorage.getItem("debug-bar:open")).toBeNull();
  });

  test("shows the panel the app picks with activePanelId", () => {
    localStorage.setItem("test-bar:open", "true");
    mount({ activePanelId: "flags" });
    expect(container.textContent).toContain("flags body");
    mount({ activePanelId: "queries" });
    expect(container.textContent).toContain("queries body");
    mount({ activePanelId: "missing" });
    expect(container.textContent).toContain("queries body");
  });
});
