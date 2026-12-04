import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** human-readable name of the wrapped part, used in the fallback message */
  label?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("A section failed to render:", error, info.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="mx-auto my-12 max-w-xl rounded-[14px] border border-brick/40 bg-brick-soft/60 p-6 text-center">
        <p className="text-xl font-semibold text-ink">
          Something went wrong{this.props.label ? ` in the ${this.props.label}` : ""}.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-ink-2">
          The rest of the page still works. You can retry this part or reload the page.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={this.reset}
            className="h-10 rounded-lg bg-ink px-4 text-sm font-semibold text-paper-2 transition hover:bg-ink-2"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-10 rounded-lg border border-line-strong bg-paper-2 px-4 text-sm font-semibold text-ink transition hover:border-ink"
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
