/**
 * Один способ прокрутки на сайте.
 *
 * scrollIntoView учитывает scroll-margin, но при sticky-шапке и ленивой
 * отрисовке карточек браузер иногда доезжает и отпрыгивает назад.
 * Здесь позиция считается один раз по offsetTop, а шапка вычитается вручную.
 */
export const HEADER_OFFSET = 72;

export function scrollToSection(id, { behavior = 'smooth' } = {}) {
  if (typeof window === 'undefined') return;

  if (!id || id === 'home' || id === 'top') {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  const el = document.getElementById(id);
  if (!el) return;

  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET);
  window.scrollTo({ top, behavior });
}
