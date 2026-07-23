import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * React Three Fiber render errors (e.g. a driver quirk, context loss, an unsupported GL
 * feature) can't be caught with a try/catch in a function component — only a class-based
 * error boundary catches render-phase errors in its subtree. If the 3D scene throws for any
 * reason, we quietly fall back to the 2D SVG hero animation instead of crashing the homepage.
 */
export default class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('3D hero scene failed to render — falling back to the 2D animation.', error);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}
