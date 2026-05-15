'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: LucideIcon;
  delay?: number;
  trend?: 'up' | 'down';
}

export default function StatCard({ title, value, change, icon: Icon, delay = 0, trend = 'up' }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-panel rounded-[12px] p-6 flex flex-col relative overflow-hidden group hover:shadow-[0_0_40px_rgba(255,23,68,0.15)] transition-all-03 border-primary/5 hover:border-primary/20"
    >
      <div className="flex justify-between items-start mb-4">
        <span className="font-label-sm uppercase tracking-widest text-on-surface-variant text-[10px]">{title}</span>
        <Icon className="text-outline-variant group-hover:text-primary transition-colors duration-300" size={18} />
      </div>

      <div className="flex items-end justify-between">
        <span className="font-bold text-4xl text-on-surface tracking-tighter">{value}</span>

        <div className="w-24 h-8 relative">
          <svg className="w-full h-full" viewBox="0 0 100 30">
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: delay + 0.5 }}
              d="M0,25 L20,15 L40,20 L60,5 L80,10 L100,2"
              fill="none"
              stroke={trend === 'up' ? '#ff1744' : '#ffb4ab'}
              strokeWidth="2"
              className={trend === 'up' ? 'drop-shadow-[0_0_8px_rgba(255,23,68,0.5)]' : ''}
            />
          </svg>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
    </motion.div>
  );
}
