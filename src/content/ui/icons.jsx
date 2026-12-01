const base = {
  width: '1.1em', height: '1.1em', viewBox: '0 0 20 20',
  fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round',
};

export const Check = () => (<svg {...base} strokeWidth="1.8"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>);
export const Trash = () => (<svg {...base} strokeWidth="1.6"><path d="M4 6h12M8 6V4h4v2m-5 3v6m6-6v6M5.5 6l.7 10h7.6l.7-10" /></svg>);
export const Plus = () => (<svg {...base} strokeWidth="1.8"><path d="M10 4v12M4 10h12" /></svg>);