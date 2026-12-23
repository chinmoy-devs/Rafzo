function flip() {
  const root = document.documentElement;
  const next = root.classList.contains('light') ? 'dark' : 'light';
  root.classList.remove('light', 'dark');
  root.classList.add(next);
  try {
    localStorage.setItem('rafzo_theme', next);
  } catch {
    // Private mode: the theme still changes, it just is not remembered
  }
}

/** Swaps light and dark. The new theme spreads over the page as a circle from (x, y). */
export function toggleTheme(x: number, y: number) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !document.startViewTransition) {
    flip();
    return;
  }
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  document
    .startViewTransition(flip)
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    )
    // Skipped by the browser, e.g. in a hidden tab. The theme has changed all the same
    .catch(() => {});
}
