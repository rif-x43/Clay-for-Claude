import { useLayoutEffect, useState } from 'react';

const KEY = 'clay:theme';

function initial() {
  try {
    const t = localStorage.getItem(KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {}
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Follows the system until the user flips the switch; after that their choice sticks.
export function useTheme() {
  const [theme, setTheme] = useState(initial);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try { localStorage.setItem(KEY, next); } catch {}
  }

  return [theme, toggle];
}