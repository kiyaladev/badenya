import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CloseIcon, DashboardIcon, GroupsIcon, InboxIcon, LogoutIcon, MenuIcon, TransactionsIcon, UsersIcon } from './Icons';
import { ui } from '../utils/ui';

const navItems: { name: string; path: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { name: 'Tableau de bord', path: '/dashboard', icon: DashboardIcon },
  { name: 'Utilisateurs', path: '/users', icon: UsersIcon },
  { name: 'Groupes', path: '/groups', icon: GroupsIcon },
  { name: 'Transactions', path: '/transactions', icon: TransactionsIcon },
  { name: 'Messages', path: '/inbox', icon: InboxIcon },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="flex items-center gap-2.5">
    <img src="/badenya.svg" alt="" width={28} height={28} className="h-7 w-7 rounded-md" />
    <div className={`leading-tight ${compact ? 'sr-only xl:not-sr-only' : ''}`}>
      <p className="text-sm font-semibold text-ink">Badenya</p>
      <p className="text-xs text-ink-muted">Administration</p>
    </div>
  </div>;
}

export default function AdminLayout({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  const navigate = useNavigate();
  const { logout, isLoading } = useAuthStore();
  const [open, setOpen] = useState(false);
  const panelRef = useFocusTrap<HTMLDivElement>(open);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  // compact : rail d'icônes (1024–1279 px), le libellé reste lisible par les lecteurs d'écran et en infobulle.
  const renderNavigation = (compact = false) => navItems.map(({ name, path, icon: Icon }) => <NavLink key={path} to={path} onClick={() => setOpen(false)} title={compact ? name : undefined}
    className={({ isActive }) => `group flex items-center gap-2.5 rounded-md py-2 text-sm font-medium transition-colors duration-150 ${compact ? 'justify-center px-2 xl:justify-start xl:px-2.5' : 'px-2.5'} ${isActive ? 'bg-accent-weak text-accent' : 'text-ink-muted hover:bg-canvas hover:text-ink'}`}>
    {({ isActive }) => <><Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent' : 'text-ink-muted group-hover:text-ink'}`} /><span className={compact ? 'sr-only xl:not-sr-only' : undefined}>{name}</span></>}
  </NavLink>);
  const renderLogout = (compact = false) => <button disabled={isLoading} title={compact ? 'Déconnexion' : undefined} onClick={async () => { await logout(); navigate('/login', { replace: true }); }} className={`${ui.ghostButton} w-full ${compact ? 'justify-center px-2 xl:justify-start xl:px-2.5' : 'justify-start px-2.5'}`}>
    <LogoutIcon className="h-4 w-4 shrink-0" /><span className={compact ? 'sr-only xl:not-sr-only' : undefined}>Déconnexion</span>
  </button>;
  return <div className="min-h-screen bg-canvas text-ink">
    <a href="#admin-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-md focus:bg-surface focus:p-3">Aller au contenu</a>
    <div className="lg:flex" inert={open}>
      <aside className="hidden shrink-0 border-r border-border bg-surface lg:block lg:w-16 xl:w-60">
        <div className="sticky top-0 flex h-screen flex-col">
          <div className="flex h-16 items-center justify-center border-b border-border px-3 xl:justify-start xl:px-5"><Brand compact /></div>
          <nav aria-label="Administration" className="flex-1 space-y-0.5 overflow-y-auto p-3">{renderNavigation(true)}</nav>
          <div className="border-t border-border p-3">{renderLogout(true)}</div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6 lg:hidden">
          <Brand />
          <button className={ui.secondaryButton} aria-expanded={open} aria-controls="admin-menu" onClick={() => setOpen(true)}><MenuIcon className="h-4 w-4 text-ink-muted" />Menu</button>
        </header>
        <main id="admin-content" className="mx-auto min-w-0 max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
          <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink">{subtitle}</h1>
          {children}
        </main>
      </div>
    </div>
    {open && <div className="fixed inset-0 z-50 bg-ink/40" onClick={() => setOpen(false)}>
      <div id="admin-menu" ref={panelRef} role="dialog" aria-modal="true" aria-label="Navigation administration" onClick={event => event.stopPropagation()} className="flex h-full w-72 max-w-[90vw] flex-col bg-surface shadow-[0_16px_48px_rgba(23,32,31,0.18)]">
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Brand />
          <button onClick={() => setOpen(false)} className={`${ui.ghostButton} px-2`}><CloseIcon className="h-4 w-4" /><span className="sr-only">Fermer le menu</span></button>
        </div>
        <nav aria-label="Administration mobile" className="flex-1 space-y-0.5 p-3">{renderNavigation()}</nav>
        <div className="border-t border-border p-3">{renderLogout()}</div>
      </div>
    </div>}
  </div>;
}
