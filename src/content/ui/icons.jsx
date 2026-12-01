const base = {
  width: '1.1em', height: '1.1em', viewBox: '0 0 20 20',
  fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round',
};

export const Check = () => (<svg {...base} strokeWidth="1.8"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>);
export const Trash = () => (<svg {...base} strokeWidth="1.6"><path d="M4 6h12M8 6V4h4v2m-5 3v6m6-6v6M5.5 6l.7 10h7.6l.7-10" /></svg>);
export const Plus = () => (<svg {...base} strokeWidth="1.8"><path d="M10 4v12M4 10h12" /></svg>);
export const Pencil = () => (<svg {...base} strokeWidth="1.6"><path d="m12.5 4.5 3 3M4 16l.7-3.2 8.9-8.9a1.4 1.4 0 0 1 2 0l.5.5a1.4 1.4 0 0 1 0 2l-8.9 8.9z" /></svg>);