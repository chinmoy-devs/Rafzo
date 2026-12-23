/** Throws a copy of the picture from the button into the cart of the navbar. */
export function throwToCart(from: HTMLElement, image: string) {
  const cart = document.querySelector('.site-nav a[href="/cart"]');
  if (!cart || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const start = from.getBoundingClientRect();
  const end = cart.getBoundingClientRect();
  const copy = new Image();
  copy.src = image;
  copy.alt = '';
  Object.assign(copy.style, {
    position: 'fixed',
    zIndex: '70',
    width: '120px',
    height: '120px',
    objectFit: 'contain',
    pointerEvents: 'none',
    left: `${start.left + start.width / 2 - 60}px`,
    top: `${start.top - 90}px`,
  });
  copy.className = 'product-thrown';
  document.body.append(copy);

  const x = end.left + end.width / 2 - (start.left + start.width / 2);
  const y = end.top + end.height / 2 - (start.top - 30);
  copy
    .animate(
      [
        { transform: 'translate(0, 60px) scale(0.3)', opacity: 0, easing: 'cubic-bezier(0.2, 1.3, 0.4, 1)' },
        { transform: 'translate(0, -20px) scale(1) rotate(-8deg)', opacity: 1, offset: 0.35, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
        { transform: `translate(${x}px, ${y}px) scale(0.12) rotate(200deg)`, opacity: 1 },
      ],
      { duration: 1000 }
    )
    .finished.finally(() => copy.remove());
}
