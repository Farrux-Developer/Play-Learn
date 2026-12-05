"use client";

import { Component, type ReactNode } from "react";

type SceneErrorBoundaryProps = {
  onError: () => void;
  children: ReactNode;
};

// A scene that cannot start (no GPU, a script that never arrived) disappears quietly, and the
// picture behind it stays. React offers error boundaries only as classes.
export class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
