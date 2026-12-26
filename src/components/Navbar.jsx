import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Sprout,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../services/api';
import { getSocket } from '../services/socket';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t, currentLanguage, languages } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);

  const loadNotifs = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/api/notifications');
      setNotifs(data.items || []);
      setUnread(data.unread_count || 0);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    if (user) {
      loadNotifs();
      const socket = getSocket();
      const onNotif = () => loadNotifs();
      socket.on('notification', onNotif);
      return () => socket.off('notification', onNotif);
    } else {
      setNotifs([]);
      setUnread(0);
    }
  }, [user]);

  const markAllRead = async () => {
    try {
      await api.post('/api/notifications/read-all');
      loadNotifs();
    } catch {
      // ignore
    }
  };

  const dashboardPath =
    user?.role === 'FARMER'
      ? '/farmer/dashboard'
      : user?.role === 'BUYER'
      ? '/buyer/dashboard'
      : user?.role === 'ADMIN'
      ? '/admin/dashboard'
      : '/login';

  const navLinks = [
    { label: t('marketplace'), to: '/marketplace' },
    { label: t('marketIntel'), to: '/market-intelligence' },
    { label: t('equipment'), to: '/equipment' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#16834A] to-[#105C36] text-white shadow-sm">
            <Sprout className="h-6 w-6" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-[#105C36]">
              AgriConnect <span className="text-[#16834A]">AI</span>
            </span>
            <p className="hidden text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:block">
              Direct Farm Trading
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#F2FAF4] text-[#105C36]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#16834A]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setLangOpen((v) => !v);
                setNotifOpen(false);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#16834A]/40"
              aria-label="Select language"
            >
              <Globe className="h-4 w-4 text-[#16834A]" />
              <span className="hidden sm:inline">{currentLanguage.native}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 max-h-80 w-60 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Indian Scheduled Languages (22+EN)
                </p>
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setLang(l.code);
                      setLangOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm transition ${
                      lang === l.code
                        ? 'bg-[#F2FAF4] font-semibold text-[#105C36]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      {l.native} <span className="text-xs text-slate-400">({l.name})</span>
                    </span>
                    {!l.fullLocal && (
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold text-amber-700">
                        EN*
                      </span>
                    )}
                  </button>
                ))}
                <p className="mt-1 border-t border-slate-100 px-2.5 pt-2 text-[10px] text-slate-500">
                  *Languages without local packs fall back to English until Bhashini API is connected.
                </p>
              </div>
            )}
          </div>

          {user ? (
            <>
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => {
                    setNotifOpen((v) => !v);
                    setLangOpen(false);
                    if (!notifOpen) loadNotifs();
                  }}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#16834A]/40 hover:text-[#16834A]"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-sm font-bold text-slate-800">{t('notifications')}</span>
                      {unread > 0 && (
                        <button
                          onClick={markAllRead}
                          className="text-xs font-semibold text-[#16834A] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifs.length === 0 ? (
                        <p className="p-4 text-center text-xs text-slate-500">No notifications yet.</p>
                      ) : (
                        notifs.slice(0, 8).map((n) => (
                          <div
                            key={n.id}
                            onClick={async () => {
                              if (!n.is_read) {
                                await api.post(`/api/notifications/${n.id}/read`).catch(() => {});
                                loadNotifs();
                              }
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`cursor-pointer border-b border-slate-50 px-4 py-3 text-left transition hover:bg-slate-50 ${
                              !n.is_read ? 'bg-[#F2FAF4]/70' : ''
                            }`}
                          >
                            <p className="text-xs font-bold text-slate-800">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Link to={dashboardPath} className="btn-primary hidden px-3.5 py-2 text-xs sm:inline-flex">
                <UserIcon className="h-3.5 w-3.5" />
                {t('dashboard')}
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:flex"
                title={t('logout')}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-secondary px-4 py-2 text-xs">
                {t('login')}
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2 text-xs">
                {t('register')}
              </Link>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-[#F2FAF4]"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary mt-2 w-full"
                >
                  {t('dashboard')} ({user.role})
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="btn-secondary mt-2 w-full"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary">
                  {t('login')}
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary">
                  {t('register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
