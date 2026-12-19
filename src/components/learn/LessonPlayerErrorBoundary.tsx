import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean };

// Keeps a failure inside the video player from blanking the whole Learning page.
export class LessonPlayerErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('LessonVideoPlayer failed:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          The lesson video could not be displayed, but your notes and quiz below are
          unaffected.
        </div>
      );
    }
    return this.props.children;
  }
}
