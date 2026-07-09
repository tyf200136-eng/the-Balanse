import { Component, type ReactNode } from "react";

export class FlowerErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("FlowerScene failed to load, hiding decorative background:", error);
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}