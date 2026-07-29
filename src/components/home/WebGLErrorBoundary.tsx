"use client";

import { Component, ReactNode } from "react";
import HeroSceneFallback from "./HeroSceneFallback";

interface State { failed: boolean }

export default class WebGLErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <HeroSceneFallback />;
    return this.props.children;
  }
}
