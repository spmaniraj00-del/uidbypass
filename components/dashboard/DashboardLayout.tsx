'use client';

import Sidebar from './Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search, User, Loader2, Gauge } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [uidUsage, setUidUsage] = useState<{ total: number; max: number; todayCount: number; dailyLimit: number } | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    if (session?.user?.name) {
      fetch('/api/user/uid-usage')
        .then(res => res.json())
        .then(data => {
          if (data.success) setUidUsage(data);
        })
        .catch(() => {});
        
      fetch('/api/user/profile')
        .then(res => res.json())
        .then(data => {
          if (data.success) setProfile(data.data);
        })
        .catch(() => {});
    }
  }, [session]);

  const rawRole = (session?.user as any)?.role || 'User';
  const isAdmin = rawRole.toLowerCase().includes('admin');
  const role = isAdmin ? 'ADMIN' : rawRole;

  if (status === 'loading') {
    return (
      <div className="h-screen h-dvh bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="animate-spin text-primary" size={40} />
          <span className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] animate-pulse">Establishing Secure Uplink...</span>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="flex h-screen h-dvh overflow-hidden bg-background text-on-background font-body-md">
      <Sidebar />

      <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-outline-variant px-4 lg:px-8 py-3 lg:py-4 bg-background z-40 shrink-0">
          {/* Left: breadcrumb - hidden on small mobile to make room */}
          <div className="hidden sm:flex items-center gap-2 pl-0 lg:pl-0">
            <span className="text-on-surface-variant font-label-sm uppercase tracking-widest text-[10px]">
              {isAdmin ? 'Admin Panel' : 'User Terminal'}
            </span>
            <span className="text-outline-variant">/</span>
            <span className="text-primary font-label-sm uppercase tracking-widest text-[10px] neon-text">Dashboard</span>
          </div>
          {/* Mobile: spacer for hamburger */}
          <div className="sm:hidden w-10"></div>

          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 flex-1 justify-end">
            {/* Search - hide on very small screens */}
            <div className="hidden sm:flex glass-panel-darker rounded-[12px] items-center px-3 lg:px-4 py-2 w-40 lg:w-64 focus-within:shadow-[0_0_40px_rgba(255,23,68,0.15)] focus-within:border-primary/50 transition-all duration-300">
              <Search size={16} className="text-outline mr-2 shrink-0" />
              <input
                type="text"
                placeholder="Search UIDs..."
                className="bg-transparent border-none text-on-background placeholder-outline font-body-md text-sm w-full focus:outline-none focus:ring-0 p-0"
              />
            </div>

            <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
              {!isAdmin && uidUsage && (
                <div className="glass-panel rounded-[12px] px-2.5 sm:px-4 py-1.5 sm:py-2 flex items-center gap-2 sm:gap-3 border-primary/20 bg-primary/5">
                  <Gauge size={14} className="text-primary shrink-0 sm:hidden" />
                  <Gauge size={16} className="text-primary shrink-0 hidden sm:block" />
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <div className="flex flex-col">
                      <span className="text-[7px] sm:text-[8px] font-bold text-outline uppercase tracking-widest leading-none">UIDs</span>
                      <span className="text-[10px] sm:text-xs font-bold text-on-surface font-mono leading-tight">{uidUsage.total}<span className="text-outline">/{uidUsage.max}</span></span>
                    </div>
                    <div className="w-px h-4 sm:h-6 bg-white/10"></div>
                    <div className="flex flex-col">
                      <span className="text-[7px] sm:text-[8px] font-bold text-outline uppercase tracking-widest leading-none">Today</span>
                      <span className="text-[10px] sm:text-xs font-bold text-on-surface font-mono leading-tight">{uidUsage.todayCount}<span className="text-outline">/{uidUsage.dailyLimit}</span></span>
                    </div>
                  </div>
                </div>
              )}

              <button className="relative glass-panel rounded-[10px] sm:rounded-[12px] w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-on-background hover:shadow-[0_0_40px_rgba(255,23,68,0.15)] transition-all duration-300 border-primary/5">
                <Bell size={16} className="sm:hidden" />
                <Bell size={18} className="hidden sm:block" />
                <div className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_#ff1744]"></div>
              </button>

              <button className="glass-panel rounded-[10px] sm:rounded-[12px] pl-1.5 sm:pl-2 pr-2.5 sm:pr-4 py-1 sm:py-1.5 flex items-center gap-1.5 sm:gap-2 hover:shadow-[0_0_40px_rgba(255,23,68,0.15)] transition-all duration-300 border-primary/5">
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-[6px] sm:rounded-[8px] bg-surface-variant border border-outline-variant overflow-hidden">
                  {(profile?.profileImage || session?.user?.image) ? (
                    <img src={profile?.profileImage || session?.user?.image} alt={profile?.displayName || session.user.name || 'User'} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <User size={12} className="text-primary sm:hidden" />
                      <User size={14} className="text-primary hidden sm:block" />
                    </div>
                  )}
                </div>
                <span className="font-label-sm tracking-widest text-[9px] sm:text-[10px] text-on-background uppercase font-bold hidden sm:inline">
                  {profile?.displayName || role}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Content area - the ONLY scrollable zone */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key="dashboard-content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="max-w-[1600px] w-full mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
