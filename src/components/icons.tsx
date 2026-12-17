import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const IconSearch = (p: P) => (<svg aria-hidden="true" {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const IconBag = (p: P) => (<svg aria-hidden="true" {...base} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const IconHome = (p: P) => (<svg aria-hidden="true" {...base} {...p}><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z" /></svg>);
export const IconBook = (p: P) => (<svg aria-hidden="true" {...base} {...p}><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" /><path d="M5 17a3 3 0 0 1 3-3h11" /></svg>);
export const IconPen = (p: P) => (<svg aria-hidden="true" {...base} {...p}><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13 7 4 4" /></svg>);
export const IconCalendar = (p: P) => (<svg aria-hidden="true" {...base} {...p}><rect x="4" y="5" width="16" height="15" rx="1" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>);
export const IconClose = (p: P) => (<svg aria-hidden="true" {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconMenu = (p: P) => (<svg aria-hidden="true" {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconMinus = (p: P) => (<svg aria-hidden="true" {...base} width={14} height={14} {...p}><path d="M5 12h14" /></svg>);
export const IconPlus = (p: P) => (<svg aria-hidden="true" {...base} width={14} height={14} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const IconPin = (p: P) => (<svg aria-hidden="true" {...base} {...p}><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></svg>);
export const IconArrow = (p: P) => (<svg aria-hidden="true" {...base} width={18} height={18} {...p}><path d="M4 12h16M14 6l6 6-6 6" /></svg>);
export const IconBack = (p: P) => (<svg aria-hidden="true" {...base} width={18} height={18} {...p}><path d="M20 12H4M10 6l-6 6 6 6" /></svg>);
export const IconOut = (p: P) => (<svg aria-hidden="true" {...base} width={14} height={14} {...p}><path d="M7 17 17 7M9 7h8v8" /></svg>);
export const IconChevron = (p: P) => (<svg aria-hidden="true" {...base} width={16} height={16} {...p}><path d="m6 9 6 6 6-6" /></svg>);
export const IconStar = ({ filled = true, ...p }: P & { filled?: boolean }) => (
  <svg width={14} height={14} viewBox="0 0 24 24" aria-hidden {...p}>
    <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
export const IconWhatsApp = (p: P) => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z" />
  </svg>
);
