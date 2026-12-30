import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<
  { children: ReactNode; onReset?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    const { onReset } = this.props;
    return (
      <div className={onReset ? "empty" : "app empty crashed"} role="alert">
        Something went wrong while showing this.
        <button
          onClick={() => {
            if (!onReset) return location.reload();
            onReset();
            this.setState({ failed: false });
          }}
        >
          {onReset ? "Back to gallery" : "Reload"}
        </button>
        {!onReset && (
          // Damaged saved data would otherwise fail again on every reload.
          <button
            onClick={() => {
              if (
                !window.confirm(
                  "Delete all saved favorites, collections, presets and preferences? This cannot be undone.",
                )
              )
                return;
              try {
                localStorage.clear();
              } catch {
                // Storage is unavailable, so there is nothing to clear.
              }
              location.reload();
            }}
          >
            Clear saved favorites, collections and presets, then reload
          </button>
        )}
      </div>
    );
  }
}
