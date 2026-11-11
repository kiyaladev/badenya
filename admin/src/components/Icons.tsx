import type { ReactNode, SVGProps } from 'react';

// Icônes au trait (24 × 24, trait 1,75), dessinées dans l'esprit de Lucide. Couleur héritée (currentColor).
type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, className = 'h-4 w-4', ...props }: IconProps & { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className} {...props}>{children}</svg>;
}

export function DashboardIcon(props: IconProps) {
  return <Svg {...props}><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></Svg>;
}
export function UsersIcon(props: IconProps) {
  return <Svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Svg>;
}
export function GroupsIcon(props: IconProps) {
  return <Svg {...props}><circle cx="12" cy="8" r="3" /><circle cx="5" cy="10" r="2" /><circle cx="19" cy="10" r="2" /><path d="M7 20v-1a5 5 0 0 1 10 0v1" /><path d="M2 20v-.5A3 3 0 0 1 5.5 16.6" /><path d="M22 20v-.5a3 3 0 0 0-3.5-2.9" /></Svg>;
}
export function TransactionsIcon(props: IconProps) {
  return <Svg {...props}><path d="M7 4 3 8l4 4" /><path d="M3 8h13" /><path d="m17 20 4-4-4-4" /><path d="M21 16H8" /></Svg>;
}
export function InboxIcon(props: IconProps) {
  return <Svg {...props}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></Svg>;
}
export function LogoutIcon(props: IconProps) {
  return <Svg {...props}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></Svg>;
}
export function MenuIcon(props: IconProps) {
  return <Svg {...props}><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></Svg>;
}
export function CloseIcon(props: IconProps) {
  return <Svg {...props}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>;
}
export function ChevronLeftIcon(props: IconProps) {
  return <Svg {...props}><path d="m15 18-6-6 6-6" /></Svg>;
}
export function ChevronRightIcon(props: IconProps) {
  return <Svg {...props}><path d="m9 18 6-6-6-6" /></Svg>;
}
export function SearchIcon(props: IconProps) {
  return <Svg {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>;
}
export function MailIcon(props: IconProps) {
  return <Svg {...props}><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></Svg>;
}
export function LockIcon(props: IconProps) {
  return <Svg {...props}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>;
}
export function AlertIcon(props: IconProps) {
  return <Svg {...props}><circle cx="12" cy="12" r="9" /><path d="M12 8v4" /><path d="M12 16h.01" /></Svg>;
}
