// Browser: a short message at the bottom of the page (the element is in Layout.astro).
let timer = 0;
export function toast(text: string) {
  const box = document.querySelector<HTMLElement>('[data-toast]');
  if (!box) return;
  box.textContent = text;
  box.classList.add('on');
  clearTimeout(timer);
  timer = window.setTimeout(() => box.classList.remove('on'), 3200);
}
