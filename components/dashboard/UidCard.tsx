'use client';

import { motion } from 'framer-motion';
import { Smartphone, Monitor, Globe, Shield, Clock } from 'lucide-react';

interface UidCardProps {
  id: string;
  name: string;
  status: 'active' | 'pending' | 'revoked' | 'expired';
  device: 'mobile' | 'desktop' | 'web';
  lastUsed: string;
}

export default function UidCard({ id, name, status, device, lastUsed }: UidCardProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'active': return 'text-primary bg-primary/10 border-primary/20 shadow-[0_0_10px_rgba(0,229,255,0.1)]';
      case 'pending': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'expired':
      case 'revoked': return 'text-red-400 bg-red-400/10 border-red-400/20';
    }
  };

  const getDeviceIcon = () => {
    switch (device) {
      case 'mobile': return Smartphone;
      case 'desktop': return Monitor;
      case 'web': return Globe;
    }
  };

  const Icon = getDeviceIcon();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel rounded-[12px] p-5 flex flex-col gap-4 hover:shadow-[0_0_40px_rgba(0,229,255,0.15)] transition-all-03"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[8px] glass-panel flex items-center justify-center border-white/10">
            <Icon size={18} className="text-on-surface-variant" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-on-surface tracking-tight">{name}</span>
            <span className="text-[10px] font-mono text-on-surface-variant opacity-70">{id}</span>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-[12px] text-[10px] font-bold uppercase border tracking-widest ${getStatusColor()}`}>
          {status}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">
          <div className="flex items-center gap-2">
            <Clock size={12} className="opacity-50" />
            <span>Last used</span>
          </div>
          <span className="text-on-surface">{lastUsed}</span>
        </div>
        <div className="flex items-center justify-between text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">
          <div className="flex items-center gap-2">
            <Shield size={12} className="opacity-50" />
            <span>Security</span>
          </div>
          <span className="text-primary">LVL 5</span>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button className="flex-1 py-3 rounded-[12px] bg-primary text-on-primary text-[10px] font-bold uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-[0_0_15px_rgba(0,229,255,0.2)]">
          Manage
        </button>
        <button className="px-3 py-3 rounded-[12px] bg-white/5 border border-white/10 text-on-surface hover:bg-white/10 transition-colors">
          <Shield size={14} />
        </button>
      </div>
    </motion.div>
  );
}
