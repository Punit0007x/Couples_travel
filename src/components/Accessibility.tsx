import React from 'react';

/**
 * Skip to main content link for keyboard accessibility
 */
export const SkipLink: React.FC = () => (
  <a
    href="#main-content"
    className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-rose-600 focus:px-4 focus:py-2 focus:text-white focus:font-bold focus:shadow-lg"
  >
    Skip to main content
  </a>
);

/**
 * Live region for announcing dynamic changes to screen readers
 */
export const LiveRegion: React.FC<{
  message: string;
  politeness?: 'polite' | 'assertive';
  className?: string;
}> = ({ message, politeness = 'polite', className = '' }) => (
  <div
    role="status"
    aria-live={politeness}
    aria-atomic="true"
    className={`sr-only ${className}`}
  >
    {message}
  </div>
);

/**
 * Focus trap for modals and dialogs
 */
export const useFocusTrap = (
  isActive: boolean,
  containerRef: React.RefObject<HTMLElement | null>
) => {
  React.useEffect(() => {
    if (!isActive || !containerRef.current) return;

    const container = containerRef.current;
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    container.addEventListener('keydown', handleTab);
    firstElement?.focus();

    return () => {
      container.removeEventListener('keydown', handleTab);
    };
  }, [isActive, containerRef]);
};

/**
 * Announce route/mode changes to screen readers
 */
export const useRouteAnnouncer = (message: string, deps: React.DependencyList) => {
  const [announcement, setAnnouncement] = React.useState('');

  React.useEffect(() => {
    setAnnouncement(message);
    // Clear after announcement is made
    const timer = setTimeout(() => setAnnouncement(''), 1000);
    return () => clearTimeout(timer);
  }, deps);

  return <LiveRegion message={announcement} politeness="polite" />;
};
