import { ctl } from '../ctl.js';

const ICON = `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h12m0 0-3-3m3 3-3 3"/><path d="M17 13H5m0 0 3-3m-3 3 3 3"/></svg>`;

// claude.ai draws icons as an icon-font span (data-cds="Icon") or an <svg>.
// Call this AFTER the clone is in the DOM so the original icon's size can be measured.
export function swapIcon(container) {
  const slot = container.querySelector('svg, [data-cds="Icon"]');
  const tpl = document.createElement('template');
  tpl.innerHTML = ICON;
  const svg = tpl.content.firstChild;

  const size = Math.round(slot?.getBoundingClientRect().width) || 20;
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.style.flex = 'none';

  if (slot) {
    if (slot.getAttribute('class')) svg.setAttribute('class', slot.getAttribute('class'));
    slot.replaceWith(svg);
  } else {
    container.prepend(svg);
  }
}

// Remove attributes that tie a clone to claude.ai's own menus and tooltips.
export function scrub(el) {
  for (const a of [...el.attributes]) {
    if (/^(id|href|aria-(controls|expanded|haspopup|describedby|owns)|data-(state|highlighted|testid|popup-open|pressed|open|base-ui.*|radix.*))$/.test(a.name)) {
      el.removeAttribute(a.name);
    }
  }
  el.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
}

export function setText(el, text) {
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (n.nodeValue.trim()) {
      n.nodeValue = text;
      return;
    }
  }
}

export function hover(el, kind) {
  el.addEventListener('mouseenter', () => ctl.open(kind, el));
  el.addEventListener('mouseleave', ctl.closeSoon);
  el.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    ctl.open(kind, el);
  });
}

// Find a menu row by its visible text: the nearest link/button/menuitem around that text.
export function rowByText(root, text) {
  const rw = root.getBoundingClientRect().width;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    if (n.nodeValue.trim() !== text) continue;
    const el = n.parentElement.closest('a,button,[role^="menuitem"]');
    if (el && root.contains(el) && el.getBoundingClientRect().height <= 64) return el;
    for (let p = n.parentElement; p && p !== root; p = p.parentElement) {
      const r = p.getBoundingClientRect();
      if (r.width >= rw * 0.9 && r.height <= 64) return p;
    }
  }
  return null;
}