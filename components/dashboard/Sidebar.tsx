'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  UserPlus,
  RefreshCcw,
  Users,
  Trash2,
  Code,
  Rocket,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  UserCog,
  Globe,
  Shield,
  Server,
  Settings,
  Wrench,
  Menu,
  X,
  ScrollText
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

interface MenuItem {
  icon: any;
  label: string;
  href: string;
}

interface MenuSection {
  title?: string;
  items: MenuItem[];
}

export default function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const rawRole = (session?.user as any)?.role || '';
  const isAdmin = rawRole.toLowerCase().includes('admin');
  const isOperator = rawRole.toLowerCase() === 'operator';
  const isDiscordFree = rawRole === 'discord_free';

  // Load from cache instantly, then refresh from API in background
  const [siteTitle, setSiteTitle] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('site_title') || '';
    return '';
  });
  const [siteImage, setSiteImage] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('site_image') || '';
    return '';
  });

  const fetchSiteSettings = () => {
    fetch('/api/admin/site-settings')
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data) {
          const t = d.data.site_title || '';
          const i = d.data.site_image || '';
          setSiteTitle(t);
          setSiteImage(i);
          localStorage.setItem('site_title', t);
          localStorage.setItem('site_image', i);
        }
      })
      .catch(() => { });
  };

  useEffect(() => {
    fetchSiteSettings();
    const handler = () => fetchSiteSettings();
    window.addEventListener('siteSettingsUpdated', handler);
    return () => window.removeEventListener('siteSettingsUpdated', handler);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const sections: MenuSection[] = isDiscordFree ? [
    { items: [{ icon: Rocket, label: 'Free Bypass', href: '/dashboard/free-bypass' }] }
  ] : [
    // General section — visible to everyone
    {
      items: [
        { icon: Home, label: 'Dashboard', href: '/dashboard' },
        { icon: UserPlus, label: 'Create UID', href: '/dashboard/create' },
        { icon: RefreshCcw, label: 'Update UID', href: '/dashboard/update' },
        { icon: Users, label: 'All UIDs', href: '/dashboard/all' },
        { icon: Trash2, label: 'Delete UID', href: '/dashboard/delete' },
        { icon: Globe, label: 'Free Portal', href: '/dashboard/free-portal' },
        { icon: Code, label: 'API DOCS', href: '/dashboard/docs' },
        { icon: Rocket, label: 'Bot Hosting', href: '/dashboard/bot-hosting' },
        { icon: MessageSquare, label: 'Team Chat', href: '/dashboard/chat' },
        { icon: UserCog, label: 'My Profile', href: '/dashboard/profile' },
      ]
    },
    // Admin section — only for admins and operators
    ...(isAdmin || isOperator ? [{
      title: isOperator ? 'Operation' : 'Admin',
      items: [
        { icon: UserCog, label: 'Manage Users', href: '/dashboard/users' },
        { icon: Users, label: 'Manage Clients', href: '/dashboard/clients' },
        ...(isAdmin ? [{ icon: Settings, label: 'User Limits', href: '/dashboard/user-limits' }] : []),
        { icon: Shield, label: 'Manage Portals', href: '/dashboard/manage-portals' },
        ...(isAdmin ? [{ icon: Server, label: 'API Config', href: '/dashboard/gtc-settings' }] : []),
        { icon: Users, label: 'Discord', href: '/dashboard/discord' },
        { icon: ScrollText, label: 'Audit Log', href: '/dashboard/audit-log' },
      ]
    }] : []),
    // Settings section — only for admins, at the very bottom
    ...(isAdmin ? [{
      title: 'Settings',
      items: [
        { icon: Wrench, label: 'Site Settings', href: '/dashboard/settings' },
      ]
    }] : []),
  ];

  const renderNavItem = (item: MenuItem, mobile: boolean) => {
    const isActive = item.href === '/dashboard'
      ? pathname === '/dashboard'
      : pathname.startsWith(item.href);

    return (
      <Link key={item.label} href={item.href}>
        <motion.div
          whileHover={{ x: 4 }}
          className={`
            flex items-center gap-3 px-3 py-2.5 rounded-[12px] transition-all relative group
            ${isActive ? 'bg-primary/10 border border-primary/20 text-on-surface shadow-[0_0_15px_rgba(255,23,68,0.1)]' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}
          `}
        >
          <div className={`min-w-6 flex justify-center ${isActive ? 'text-primary' : 'group-hover:text-primary transition-colors'}`}>
            <item.icon size={20} />
          </div>
          {(mobile || !isCollapsed) && (
            <span className="font-medium text-sm">{item.label}</span>
          )}
          {isActive && (mobile || !isCollapsed) && (
            <div className="absolute right-3 w-1 h-1 rounded-full bg-primary shadow-[0_0_5px_#ff1744]"></div>
          )}
        </motion.div>
      </Link>
    );
  };

  const sidebarContent = (mobile: boolean) => (
    <>
      {/* Header */}
      <div className="p-5 flex items-center gap-3">
        <div className="min-w-[40px] h-10 rounded-[12px] bg-surface-container-high border border-primary/30 flex items-center justify-center text-primary shadow-[0_0_20px_rgba(255,23,68,0.2)] overflow-hidden">
          {siteImage ? (
            <img src={siteImage} alt="Logo" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          ) : (
            <span className="font-bold text-sm tracking-tighter neon-text">UB</span>
          )}
        </div>
        {(mobile || !isCollapsed) && (
          <div className="flex flex-col min-w-0 flex-1">
            <span className="font-bold text-sm tracking-tight text-on-surface truncate">{siteTitle || 'UID BYPASS RESELLER'}</span>
            <div className="flex items-center gap-2">
              {session?.user?.image && (
                <img src={session.user.image} alt="" className="w-3 h-3 rounded-full border border-primary/30" />
              )}
              <span className="text-[10px] text-primary font-mono font-bold tracking-widest uppercase neon-text truncate">
                {session?.user?.name || 'ADMIN PANEL'}
              </span>
            </div>
          </div>
        )}
        {mobile && (
          <button onClick={() => setIsMobileOpen(false)} className="ml-auto text-outline hover:text-primary transition-colors p-1">
            <X size={22} />
          </button>
        )}
      </div>

      {/* Nav sections */}
      <nav className="flex-1 px-4 py-2 flex flex-col gap-1 overflow-y-auto no-scrollbar">
        {sections.map((section, sIdx) => (
          <div key={sIdx} className="flex flex-col">
            {/* Section divider + label */}
            {section.title && (mobile || !isCollapsed) && (
              <div className="flex items-center gap-3 mt-4 mb-2 px-1">
                <div className="flex-1 h-px bg-outline-variant/50"></div>
                <span className="text-[9px] font-bold text-outline uppercase tracking-[0.25em] shrink-0">{section.title}</span>
                <div className="flex-1 h-px bg-outline-variant/50"></div>
              </div>
            )}
            {/* Collapsed mode: just a line */}
            {section.title && !mobile && isCollapsed && (
              <div className="my-3 mx-2 h-px bg-outline-variant/50"></div>
            )}
            {/* Items */}
            <div className="flex flex-col gap-1">
              {section.items.map(item => renderNavItem(item, mobile))}
            </div>
          </div>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-outline-variant">
        <motion.button
          onClick={() => signOut({ callbackUrl: '/login' })}
          whileHover={{ x: 5 }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-on-surface-variant hover:text-red-400 hover:bg-red-400/10 transition-all"
        >
          <div className="min-w-6 flex justify-center">
            <LogOut size={20} />
          </div>
          {(mobile || !isCollapsed) && <span className="font-medium text-sm">Logout</span>}
        </motion.button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setIsMobileOpen(true)}
        className="fixed top-4 left-4 z-[60] lg:hidden w-10 h-10 rounded-[10px] bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/30 transition-all shadow-lg"
      >
        <Menu size={20} />
      </button>

      {/* Mobile drawer overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[70] lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-0 left-0 h-dvh w-[280px] bg-surface-container border-r border-outline-variant flex flex-col z-[80] lg:hidden shadow-2xl"
            >
              {sidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 80 : 256 }}
        className="h-screen bg-surface-container border-r border-outline-variant flex-col relative z-50 shrink-0 hidden lg:flex"
      >
        {sidebarContent(false)}

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-[4px] bg-primary flex items-center justify-center text-on-primary shadow-lg border border-surface-container hover:scale-110 transition-all"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </motion.aside>
    </>
  );
}
