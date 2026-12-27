import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Gracefully downgrade to 2.5D CSS/Canvas fallback without throwing console spam.
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Recursively disposes Three.js geometries and materials on unmount
 * to prevent memory leaks on mobile GPUs (e.g., 4GB RAM Android phones).
 */
export function disposeThreeObject(
  obj: { traverse?: (cb: (child: unknown) => void) => void } | null
): void {
  if (!obj || typeof obj.traverse !== 'function') return;
  obj.traverse((child) => {
    const mesh = child as {
      geometry?: { dispose?: () => void };
      material?: { dispose?: () => void } | Array<{ dispose?: () => void }>;
    };
    if (mesh.geometry?.dispose) {
      mesh.geometry.dispose();
    }
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach((m) => m?.dispose?.());
    } else if (mesh.material?.dispose) {
      mesh.material.dispose();
    }
  });
}
