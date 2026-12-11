import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  CalendarCheck,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AppShellProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ title, subtitle, action, children }: AppShellProps) {
  const { user, isDemoMode, switchDemoRole, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const isOwner = user?.role === 'owner';

  const navItems = isOwner
    ? [
        { to: '/owner', label: 'Tableau Propriétaire', icon: Building2 },
        { to: '/owner/fields', label: 'Gérer mes terrains', icon: PlusCircle },
        { to: '/fields', label: 'Explorer les terrains', icon: Compass },
        { to: '/dashboard', label: 'Vue Joueur', icon: LayoutDashboard },
        { to: '/reservations', label: 'Mes réservations', icon: CalendarCheck },
        { to: '/matches', label: 'Matchs ouverts', icon: Trophy },
        { to: '/profile', label: 'Profil', icon: User },
      ]
    : [
        { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
        { to: '/fields', label: 'Terrains', icon: Compass },
        { to: '/booking', label: 'Réserver', icon: PlusCircle },
        { to: '/reservations', label: 'Mes réservations', icon: CalendarCheck },
        { to: '/matches', label: 'Explorer les matchs', icon: Trophy },
        { to: '/my-matches', label: 'Mes matchs', icon: Users },
        { to: '/profile', label: 'Profil', icon: User },
      ];

  const mobileTabs = isOwner
    ? [
        { to: '/owner', label: 'Accueil', icon: Building2 },
        { to: '/owner/fields', label: 'Terrains', icon: PlusCircle },
        { to: '/reservations', label: 'Réservations', icon: CalendarCheck },
        { to: '/profile', label: 'Profil', icon: User },
      ]
    : [
        { to: '/dashboard', label: 'Accueil', icon: LayoutDashboard },
        { to: '/fields', label: 'Terrains', icon: Compass },
        { to: '/matches', label: 'Matchs', icon: Trophy },
        { to: '/reservations', label: 'Réservations', icon: CalendarCheck },
      ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F7F9F8] text-[#0F1713] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0B120E] text-white border-r border-white/10">
        <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            Takwira TN
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Navigation principale">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/owner' || item.to === '/dashboard'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#0E5A36] text-white'
                      : 'text-white/75 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {isDemoMode && user && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
              <p className="text-[11px] font-semibold text-emerald-300 mb-2">
                Mode Démonstration (local)
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole('player');
                    navigate('/dashboard');
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    user.role === 'player'
                      ? 'bg-[#0E5A36] text-white'
                      : 'bg-white/10 text-white/75 hover:text-white'
                  }`}
                >
                  Joueur
                </button>
                <button
                  type="button"
                  onClick={() => {
                    switchDemoRole('owner');
                    navigate('/owner');
                  }}
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    user.role === 'owner'
                      ? 'bg-[#0E5A36] text-white'
                      : 'bg-white/10 text-white/75 hover:text-white'
                  }`}
                >
                  Propriétaire
                </button>
              </div>
            </div>
          )}

          {user ? (
            <div className="flex items-center justify-between gap-2">
              <Link to="/profile" className="min-w-0 flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-[#0E5A36] text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {user.displayName.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate group-hover:text-emerald-300">
                    {user.displayName}
                  </p>
                  <p className="text-[11px] text-white/60 truncate">
                    {user.role === 'owner' ? 'Propriétaire' : 'Joueur'}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Se déconnecter"
                className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="block w-full text-center px-4 py-2.5 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
            >
              Se connecter
            </Link>
          )}
        </div>
      </aside>

      {/* Main Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Bar (Desktop + Compact Mobile Header) */}
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-white/95 backdrop-blur border-b border-[#DCE5DF] px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Ouvrir le menu"
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#0F1713] hover:bg-[#EDF2EF]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base lg:text-xl font-bold text-[#0F1713] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-[#4B5E53] truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isDemoMode && (
              <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium whitespace-nowrap">
                Mode Démonstration
              </span>
            )}
            {action}
            {!user && (
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl bg-[#0E5A36] text-white text-xs font-semibold hover:bg-[#0B472B] transition-colors whitespace-nowrap"
              >
                Connexion
              </Link>
            )}
          </div>
        </header>

        {/* Demo Mode Explicit Notice Banner */}
        {isDemoMode && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 lg:px-8 py-1.5 sm:py-2 text-xs text-amber-900 flex items-center justify-between gap-2">
            <span>
              <span className="sm:hidden">
                <strong>Mode démo local</strong> : réservations simulées.
              </span>
              <span className="hidden sm:inline">
                Vous naviguez en <strong>mode démonstration local</strong> : les réservations et matchs sont simulés dans votre navigateur et ne constituent pas des réservations réelles.
              </span>
            </span>
            <Link to="/login" className="font-semibold underline hover:text-amber-700 whitespace-nowrap shrink-0">
              Compte Google
            </Link>
          </div>
        )}

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] bg-[#0B120E] text-white h-full flex flex-col z-10 p-4">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <Link
                to="/"
                onClick={() => setMobileDrawerOpen(false)}
                className="font-display text-lg font-bold text-white"
              >
                Takwira TN
              </Link>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Fermer le menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white/75 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileDrawerOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium ${
                        isActive ? 'bg-[#0E5A36] text-white' : 'text-white/80 hover:bg-white/5'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            {isDemoMode && user && (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 mb-3">
                <p className="text-[11px] font-semibold text-emerald-300 mb-2">Rôle Démo</p>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      switchDemoRole('player');
                      setMobileDrawerOpen(false);
                      navigate('/dashboard');
                    }}
                    className={`px-2 py-2 rounded-lg text-xs font-medium ${
                      user.role === 'player' ? 'bg-[#0E5A36] text-white' : 'bg-white/10 text-white/75'
                    }`}
                  >
                    Joueur
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      switchDemoRole('owner');
                      setMobileDrawerOpen(false);
                      navigate('/owner');
                    }}
                    className={`px-2 py-2 rounded-lg text-xs font-medium ${
                      user.role === 'owner' ? 'bg-[#0E5A36] text-white' : 'bg-white/10 text-white/75'
                    }`}
                  >
                    Propriétaire
                  </button>
                </div>
              </div>
            )}

            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  handleLogout();
                }}
                className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-white/10 text-white text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                Se déconnecter
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileDrawerOpen(false)}
                className="block text-center w-full py-3 rounded-xl bg-[#0E5A36] text-white text-sm font-semibold"
              >
                Se connecter
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (Thumb Zone) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-white/95 backdrop-blur border-t border-[#DCE5DF] grid grid-cols-4 items-center"
        aria-label="Navigation mobile"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center h-full min-h-[44px] text-[11px] font-medium transition-colors ${
                  isActive ? 'text-[#0E5A36] font-semibold' : 'text-[#4B5E53]'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="truncate max-w-[76px]">{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
