import type { SVGProps } from 'react';

const base = { width: 18, height: 18, viewBox: '0 0 18 18', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const;

export const SellIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M1.800 3.800h14.400v10.400H1.800zM5 3.800v10.400M13 3.800v10.400M7.700 6.200h2.600v5.600H7.700z" strokeWidth={1.300} /></svg>
);
export const StockIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} strokeLinejoin="round" {...p}><path d="M9 1.6 15.4 5v8L9 16.4 2.6 13V5zM2.6 5 9 8.4 15.4 5M9 8.4v8" /></svg>
);
export const BarcodeIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden {...p}>
    <path d="M0 2h2.4v14H0zM4 2h1.4v14H4zM7 2h2.4v14H7zM11 2h1.4v14H11zM13.6 2h1.2v14h-1.2zM16 2h2v14h-2z" />
  </svg>
);

const line = { width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
type P = SVGProps<SVGSVGElement>;
export const SearchIcon = (p: P) => <svg {...line} {...p}><circle cx="9" cy="9" r="6.500" /><path d="m14 14 4 4" /></svg>;
export const PersonIcon = (p: P) => <svg {...line} {...p}><circle cx="10" cy="6" r="3.500" /><path d="M3 18c0-4 2.500-6 7-6s7 2 7 6" /></svg>;
export const BagIcon = (p: P) => <svg {...line} {...p}><path d="M3 7h14v11H3zM6.500 9V5.500a3.500 3.500 0 0 1 7 0V9" /></svg>;
export const CartAddIcon = (p: P) => <svg {...line} {...p}><path d="M1.500 3H4l2 10h9l1.500-5M10 8h4M15.500 2v5M13 4.500h5" /><circle cx="7" cy="17" r="1.200" fill="currentColor" /><circle cx="14" cy="17" r="1.200" fill="currentColor" /></svg>;
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => <svg {...line} fill={filled ? 'currentColor' : 'none'} {...p}><path d="M10 17C4 12.500 2 10 2 7a4 4 0 0 1 8-1.500A4 4 0 0 1 18 7c0 3-2 5.500-8 10z" /></svg>;
export const TrashIcon = (p: P) => <svg {...line} {...p}><path d="M3 5h14M7.500 5V2.500h5V5M4.500 5l.8 12.500h9.400L15.500 5M8.300 8.500v5.500M11.700 8.500v5.500" /></svg>;
export const ChevronIcon = (p: P) => <svg {...line} {...p}><path d="m5 7.500 5 5 5-5" /></svg>;
export const CheckIcon = (p: P) => <svg {...line} strokeWidth={2.600} {...p}><path d="m3 11 4.500 4.500L17 5.500" /></svg>;
export const DownloadIcon = (p: P) => <svg {...line} {...p}><path d="M10 2v11M5.500 8.500 10 13l4.500-4.500M3 17.500h14" /></svg>;
export const ImageIcon = (p: P) => <svg {...line} strokeLinejoin="miter" {...p}><path d="M2.500 3.500h15v13h-15zM3 15l5-5 3.500 3.500L14 11l3.500 3.500" /><circle cx="12.500" cy="7" r=".8" /></svg>;
export const PrintIcon = (p: P) => <svg {...line} {...p}><path d="M5.500 7V2.500h9V7M5.500 14.500H2.500V7h15v7.500h-3M5.500 12h9v5.500h-9z" /></svg>;

export const HomeIcon = (p: P) => <svg {...base} {...p}><path d="M2.600 7.600 9 2l6.400 5.600V16H11v-4.600H7V16H2.600z" strokeLinejoin="round" /></svg>;
export const OrdersIcon = (p: P) => <svg {...base} {...p}><path d="M3 6h12v10H3zM6 8V4.800a3 3 0 0 1 6 0V8" strokeLinejoin="round" /></svg>;
export const TagIcon = (p: P) => <svg {...base} {...p}><path d="M2 2.600h6.600l7.200 7.200-5.800 6L2 8.500z" strokeLinejoin="round" /><circle cx="5.600" cy="6" r=".7" fill="currentColor" /></svg>;
export const StaffIcon = (p: P) => <svg {...base} {...p}><circle cx="6.600" cy="5.600" r="2.800" /><path d="M1.400 15.600c0-3.400 2-5 5.200-5s5.200 1.600 5.200 5M11.800 3a2.800 2.800 0 0 1 0 5.200M13.600 11c2 .6 3 2.200 3 4.600" strokeLinecap="round" /></svg>;
