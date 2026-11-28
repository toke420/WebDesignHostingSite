import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./admin.css";
import AdminApp from "./AdminApp";

const CRASH_KEY = "wtp:admin-crash";

/**
 * If the editor hits an error while drawing the screen, React would leave a
 * blank page. Instead, reload once so the editor comes back by itself (drafts
 * are saved on the server). If it fails again straight after reloading, show a
 * message with a Reload button rather than reloading in a loop.
 */
class CrashReload extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Editor crashed:", error, info.componentStack);
    let last: { at: number } | null = null;
    try {
      last = JSON.parse(sessionStorage.getItem(CRASH_KEY) || "null");
      sessionStorage.setItem(
        CRASH_KEY,
        JSON.stringify({
          at: Date.now(),
          message: String(error?.message || error),
          stack: String(error?.stack || "").slice(0, 2000),
          component: String(info.componentStack || "").slice(0, 2000),
        }),
      );
    } catch {
      // Storage blocked: still reload once below.
    }
    if (!last || Date.now() - last.at > 15000) location.reload();
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="center-screen" style={{ flexDirection: "column", gap: 12 }}>
        <p>Reloading the editor…</p>
        <button className="button-primary" onClick={() => location.reload()}>
          Reload now
        </button>
      </div>
    );
  }
}

try {
  const last = sessionStorage.getItem(CRASH_KEY);
  if (last) console.warn("Editor reloaded after a crash:", JSON.parse(last));
} catch {
  // ignore
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <CrashReload>
      <AdminApp />
    </CrashReload>
  </React.StrictMode>,
);
