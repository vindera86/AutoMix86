import { useEffect } from 'react';

/**
 * Focus contract for the overlay dialogs (comparison drawer, guide, sheets).
 *
 * On open the panel itself receives focus (it is given tabIndex={-1}), so the
 * screen reader announces the dialog title instead of leaving the caret on
 * <body>. Tab is trapped inside the panel, Esc closes it, and focus returns to
 * the element that opened the dialog once it unmounts.
 */
export default function useDialogFocus(isOpen, panelRef, onClose) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const panel = panelRef.current;

    const focusables = () => {
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
        return;
      }
      if (e.key !== 'Tab') return;

      const list = focusables();
      if (list.length === 0) return;

      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;

      if (e.shiftKey) {
        if (active === first || active === panel) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    const timer = window.setTimeout(() => {
      if (panel) panel.focus();
    }, 40);

    return () => {
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
      if (previouslyFocused && typeof previouslyFocused.focus === 'function' && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, panelRef, onClose]);
}
