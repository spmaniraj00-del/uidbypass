'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  Trash2,
  Ban,
  CheckCircle,
  Loader2,
  Users,
  Gauge,
  Zap,
  X,
  AlertTriangle,
  Fingerprint,
  Power,
  PowerOff,
  Database,
  Timer,
  ShieldCheck,
  KeyRound,
  ShieldAlert
} from 'lucide-react';

interface UserData {
  _id: string;
  username: string;
  status: 'active' | 'banned' | 'pending';
  balance: number;
  apiEnabled: boolean;
  dailyUidLimit: number;
  maxUidLimit: number;
  passwordResetRequest?: boolean;
}

export default function UserManagement() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'user' | 'operator'>('user');
  const [isCreating, setIsCreating] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'users' | 'security'>('users');

  const [modal, setModal] = useState<{
    type: 'confirm' | 'delete' | 'reset_password' | null,
    user: any | null,
    action?: 'ban',
  }>({ type: null, user: null });

  const [bulkModal, setBulkModal] = useState<{
    open: boolean,
    action: 'activate_all' | 'deactivate_all' | null
  }>({ open: false, action: null });

  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [userUids, setUserUids] = useState<any[]>([]);
  const [uidsLoading, setUidsLoading] = useState(false);
  const [uidModal, setUidModal] = useState<{ open: boolean, user: UserData | null }>({ open: false, user: null });

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (data.success) setUsers(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newPassword) return;
    setIsCreating(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: newUsername, password: newPassword, role: newRole }),
      });
      const data = await res.json();
      if (data.success) {
        setNewUsername('');
        setNewPassword('');
        setNewRole('user');
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleAction = async (id: string, action: string, data?: any) => {
    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...data }),
      });
      if (res.ok) fetchUsers();
      setModal({ type: null, user: null });
    } catch (err) {
      console.error(err);
    }
  };

  const toggleApiAccess = async (user: UserData) => {
    const previousUsers = [...users];
    setUsers(users.map(u => u._id === user._id ? { ...u, apiEnabled: !u.apiEnabled } : u));

    try {
      const res = await fetch(`/api/users/${user._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiEnabled: !user.apiEnabled }),
      });
      if (!res.ok) {
        setUsers(previousUsers);
      }
    } catch (err) {
      console.error(err);
      setUsers(previousUsers);
    }
  };

  const handleBulkAction = async () => {
    if (!bulkModal.action) return;
    setBulkLoading(true);

    const previousUsers = [...users];
    const newStatus = bulkModal.action === 'activate_all' ? 'active' : 'banned';
    setUsers(users.map(u => ({ ...u, status: newStatus as 'active' | 'banned' })));
    setBulkModal({ open: false, action: null });

    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: bulkModal.action }),
      });
      if (!res.ok) {
        setUsers(previousUsers);
      } else {
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
      setUsers(previousUsers);
    } finally {
      setBulkLoading(false);
    }
  };


  const handleResetPassword = async () => {
    if (!modal.user || !resetPasswordInput) return;
    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/user-actions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: modal.user._id, action: 'reset_password', newPassword: resetPasswordInput }),
      });
      if (res.ok) {
        setModal({ type: null, user: null });
        setResetPasswordInput('');
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDismissResetRequest = async (id: string) => {
    try {
      const res = await fetch('/api/admin/user-actions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'dismiss_reset_request' }),
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
    }
  };
  
  const fetchUserUids = async (username: string) => {
    setUidsLoading(true);
    try {
      const res = await fetch(`/api/uids?creator=${encodeURIComponent(username)}`);
      const data = await res.json();
      if (data.success) setUserUids(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setUidsLoading(false);
    }
  };

  const deleteUserUid = async (uidId: string) => {
    if (!confirm('Are you sure you want to delete this UID?')) return;
    try {
      const res = await fetch(`/api/uids/${uidId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setUserUids(userUids.filter(u => u._id !== uidId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">

        <div className="lg:col-span-4 glass-panel rounded-[16px] p-6 md:p-8 flex flex-col h-full border-primary/5">
          <h3 className="text-sm md:text-base font-bold text-on-surface uppercase tracking-widest mb-6 flex items-center gap-3">
            <UserPlus size={18} className="text-primary" /> Create User
          </h3>

          <form onSubmit={handleCreateUser} className="flex flex-col gap-5" autoComplete="off">
            <input type="text" style={{display:'none'}} />
            <input type="password" style={{display:'none'}} />

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-outline uppercase tracking-[0.2em] ml-1">Username</label>
              <div className="glass-panel-darker rounded-[12px] px-5 py-4 border border-white/5 focus-within:border-primary/50 transition-all">
                <input
                  name={`user_id_${Math.random()}`}
                  className="bg-transparent border-none text-on-background placeholder-outline font-bold text-sm w-full focus:outline-none focus:ring-0 p-0 no-autofill"
                  placeholder="e.g. Shadow_Node"
                  autoComplete="one-time-code"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-outline uppercase tracking-[0.2em] ml-1">Password</label>
              <div className="glass-panel-darker rounded-[12px] px-5 py-4 border border-white/5 focus-within:border-primary/50 transition-all">
                <input
                  name={`access_key_${Math.random()}`}
                  className="bg-transparent border-none text-on-background placeholder-outline font-bold text-sm w-full focus:outline-none focus:ring-0 p-0 no-autofill"
                  placeholder="••••••••"
                  type="password"
                  autoComplete="one-time-code"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-outline uppercase tracking-[0.2em] ml-1">Account Role</label>
              <div className="flex gap-2">
                {['user', 'operator'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewRole(r as any)}
                    className={`flex-1 py-3 rounded-[12px] text-[10px] font-bold uppercase tracking-widest border transition-all ${
                      newRole === r 
                        ? 'bg-primary/20 border-primary/50 text-primary shadow-[0_0_15px_rgba(255,23,68,0.1)]' 
                        : 'bg-white/5 border-white/10 text-outline hover:border-white/20'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <button
              disabled={isCreating}
              className="mt-2 w-full rounded-[12px] bg-primary text-on-primary font-bold py-4 hover:shadow-[0_0_30px_rgba(255,23,68,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 text-sm shadow-[0_0_15px_rgba(255,23,68,0.1)]"
            >
              {isCreating ? <Loader2 className="animate-spin" size={18} /> : (
                <><Fingerprint size={18} /> Create Account</>
              )}
            </button>
          </form>
        </div>

        <div className="lg:col-span-8 glass-panel rounded-[16px] p-6 md:p-8 flex flex-col h-full border-primary/5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div className="flex bg-surface-dim/50 p-1 rounded-[12px] border border-white/5">
              <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-[10px] text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-all ${activeTab === 'users' ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(255,23,68,0.3)]' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}`}
              >
                <Users size={14} /> General
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-4 py-2 rounded-[10px] text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-all ${activeTab === 'security' ? 'bg-primary text-on-primary shadow-[0_0_15px_rgba(255,23,68,0.3)]' : 'text-on-surface-variant hover:text-on-surface hover:bg-white/5'}`}
              >
                <ShieldCheck size={14} /> Security & Resets
                {users.some(u => u.passwordResetRequest) && (
                  <span className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)] ml-1 animate-pulse" />
                )}
              </button>
            </div>

            {activeTab === 'users' && (
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  disabled={bulkLoading || users.length === 0}
                  onClick={() => setBulkModal({ open: true, action: 'activate_all' })}
                  className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-[10px] border transition-all bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 hover:border-emerald-500/40 hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Power size={14} /> Activate All
                </button>
                <button
                  disabled={bulkLoading || users.length === 0}
                  onClick={() => setBulkModal({ open: true, action: 'deactivate_all' })}
                  className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-[10px] border transition-all bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20 hover:border-red-500/40 hover:shadow-[0_0_20px_rgba(239,68,68,0.15)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <PowerOff size={14} /> Deactivate All
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="text-primary animate-spin" size={40} />
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-20 text-on-surface-variant font-bold text-[10px] border-2 border-dashed border-white/5 rounded-2xl opacity-50 uppercase tracking-widest flex flex-col items-center gap-3">
                <Users size={30} />
                No sub-operators uplinked.
              </div>
            ) : activeTab === 'users' ? (
              users.map((user: any) => (
                <motion.div
                  key={user._id}
                  layout
                  className="glass-panel-darker rounded-[18px] p-4 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-white/5 hover:border-primary/40 transition-all group relative overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6 min-w-0">
                    <div className={`w-16 h-16 rounded-[16px] flex items-center justify-center border shrink-0 ${user.status === 'active' ? 'bg-primary/10 border-primary/20 text-primary shadow-[0_0_25px_rgba(255,23,68,0.2)]' : 'bg-white/5 border-white/10 text-outline'}`}>
                      <Zap size={28} className={user.status === 'active' ? 'neon-text animate-pulse-red' : ''} />
                    </div>
                    <div className="flex flex-col gap-2.5 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-bold text-xl md:text-2xl text-on-surface tracking-tight group-hover:text-primary transition-colors truncate max-w-[200px] sm:max-w-none">{user.username}</span>
                        <span className={`text-[10px] font-bold px-3 py-1 rounded-full border uppercase tracking-[0.2em] shrink-0 ${user.status === 'active' ? 'text-primary border-primary/30 bg-primary/10' : 'text-red-400 border-red-400/30 bg-red-400/10'}`}>
                          {user.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-6 flex-wrap">
                        <div className="flex items-center gap-2.5">
                          <Timer size={16} className="text-primary/70" />
                          <span className="text-[11px] text-outline font-bold uppercase tracking-widest">Limit:</span>
                          <span className="text-on-surface text-base font-mono font-bold">{user.maxUidLimit ?? 500}</span>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/30 shadow-[0_0_5px_rgba(255,23,68,0.5)]"></div>
                        <div className="flex items-center gap-2.5">
                          <Database size={16} className="text-primary/70" />
                          <span className="text-[11px] text-outline font-bold uppercase tracking-widest">Daily:</span>
                          <span className="text-on-surface text-base font-mono font-bold">{user.dailyUidLimit ?? 200}</span>
                        </div>
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/30 shadow-[0_0_5px_rgba(255,23,68,0.5)]"></div>
                        <div className="flex items-center gap-2.5">
                          <Fingerprint size={16} className="text-primary/70" />
                          <span className="text-[11px] text-outline font-bold uppercase tracking-widest">ID:</span>
                          <span className="text-on-surface text-xs font-mono opacity-80 uppercase tracking-tighter">{user._id.slice(-8)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between lg:justify-end gap-6 sm:gap-8 mt-2 lg:mt-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/5">
                    <div className="flex items-center gap-5 sm:gap-6 border-r border-white/10 pr-6 sm:pr-8">
                      <div className="flex flex-col items-end shrink-0 gap-1">
                        <span className="text-[11px] font-bold text-outline uppercase tracking-[0.2em]">API Access</span>
                        <span className={`text-[11px] font-bold ${user.apiEnabled ? 'text-primary' : 'text-outline'} uppercase tracking-widest`}>{user.apiEnabled ? 'Enabled' : 'Disabled'}</span>
                      </div>
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleApiAccess(user);
                        }}
                        className={`relative w-16 h-8 rounded-full cursor-pointer transition-all duration-300 flex items-center shrink-0 ${user.apiEnabled ? 'bg-primary/20 border border-primary/50 shadow-[0_0_15px_rgba(255,23,68,0.1)]' : 'bg-white/5 border border-white/10'}`}
                      >
                        <motion.div
                          layout
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          animate={{ x: user.apiEnabled ? 34 : 6 }}
                          className={`w-6 h-6 rounded-full transition-colors ${user.apiEnabled ? 'bg-primary shadow-[0_0_20px_rgba(255,23,68,0.9)]' : 'bg-outline'}`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => {
                          setUidModal({ open: true, user });
                          fetchUserUids(user.username);
                        }}
                        className="p-3.5 rounded-[14px] text-on-surface-variant border border-white/10 hover:text-primary hover:bg-primary/10 transition-all flex items-center gap-2 group/btn"
                      >
                        <Database size={20} className="group-hover/btn:neon-text transition-all" />
                        <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">View UIDs</span>
                      </button>
                      <button
                        onClick={() => setModal({ type: 'confirm', user, action: 'ban' })}
                        className={`p-3.5 rounded-[14px] transition-all border ${user.status === 'active' ? 'text-on-surface-variant border-white/10 hover:text-red-400 hover:bg-red-400/10' : 'text-primary bg-primary/10 border-primary/40 shadow-[0_0_15px_rgba(255,23,68,0.15)]'}`}
                      >
                        {user.status === 'active' ? <Ban size={20} /> : <CheckCircle size={20} />}
                      </button>
                      <button
                        onClick={() => setModal({ type: 'delete', user: user })}
                        className="p-3.5 rounded-[14px] text-on-surface-variant border border-white/10 hover:text-red-500 hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </motion.div>


              ))
            ) : (
              // Security Tab Content
              users.map((user: any) => (
                <motion.div
                  key={user._id}
                  layout
                  className={`glass-panel-darker rounded-[14px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border transition-all relative overflow-hidden ${user.passwordResetRequest ? 'border-orange-500/30 bg-orange-500/5' : 'border-white/5 hover:border-primary/20'}`}
                >
                  {user.passwordResetRequest && (
                    <div className="absolute top-0 right-0 px-3 py-1 bg-orange-500/20 text-orange-400 text-[9px] font-bold uppercase tracking-widest rounded-bl-[10px] flex items-center gap-1.5">
                      <ShieldAlert size={10} /> Reset Requested
                    </div>
                  )}
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-[10px] flex items-center justify-center border shrink-0 ${user.passwordResetRequest ? 'bg-orange-500/10 border-orange-500/30 text-orange-400' : 'bg-surface-dim border-white/10 text-outline'}`}>
                      <ShieldCheck size={20} />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-base md:text-lg text-on-surface tracking-tight">{user.username}</span>
                      <div className="flex items-center gap-3 flex-wrap">
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-2 md:mt-0 pt-2 md:pt-0">
                    {user.passwordResetRequest && (
                      <button
                        onClick={() => handleDismissResetRequest(user._id)}
                        className="p-2.5 rounded-[10px] text-on-surface-variant border border-white/5 hover:text-white hover:bg-white/10 transition-all mr-1"
                        title="Dismiss Request"
                      >
                        <X size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => { setModal({ type: 'reset_password', user }); setResetPasswordInput(''); }}
                      className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4 py-2.5 rounded-[10px] border transition-all ${user.passwordResetRequest ? 'bg-orange-500/20 text-orange-400 border-orange-500/40 hover:bg-orange-500/30' : 'bg-surface-dim text-on-surface-variant border-white/10 hover:border-white/20 hover:text-white'}`}
                    >
                      <KeyRound size={14} /> Reset Pass
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modal.type && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModal({ type: null, user: null })}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-[400px] glass-panel rounded-[24px] p-8 border-primary/30 shadow-[0_0_100px_rgba(255,23,68,0.15)] overflow-hidden"
            >
              <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent ${modal.type === 'reset_password' ? 'via-orange-500' : 'via-primary'} to-transparent`}></div>

              <button
                onClick={() => setModal({ type: null, user: null })}
                className="absolute top-4 right-4 text-outline hover:text-primary transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col items-center text-center gap-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center border ${modal.type === 'reset_password' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                  {modal.type === 'reset_password' ? <KeyRound size={32} /> : <AlertTriangle size={32} />}
                </div>
                <div className="flex flex-col gap-2 w-full">
                  <h3 className={`text-xl font-bold uppercase tracking-widest ${modal.type === 'reset_password' ? 'text-orange-500' : 'text-red-500'}`}>
                    {modal.type === 'delete' ? 'Decommission' : modal.type === 'reset_password' ? 'Reset Password' : (modal.user.status === 'active' ? 'Suspend' : 'Reinstate')}
                  </h3>
                  <p className="text-xs text-on-surface-variant font-bold leading-relaxed uppercase">
                    {modal.type === 'reset_password' ? (
                      `Set new password for ${modal.user.username}`
                    ) : (
                      <>Confirm {modal.type === 'delete' ? 'deletion' : 'status change'} for <span className="text-on-surface">{modal.user.username}</span>?</>
                    )}
                  </p>
                  
                  {modal.type === 'reset_password' && (
                    <div className="mt-4 w-full">
                      <div className="glass-panel-darker rounded-[12px] px-4 py-3 border border-white/5 focus-within:border-orange-500/50 transition-all text-left">
                        <input
                          type="password"
                          className="bg-transparent border-none text-on-background placeholder-outline font-bold text-sm w-full focus:outline-none focus:ring-0 p-0"
                          placeholder="New Password"
                          value={resetPasswordInput}
                          onChange={(e) => setResetPasswordInput(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col w-full gap-3">
                  <button
                    disabled={actionLoading || (modal.type === 'reset_password' && resetPasswordInput.length < 1)}
                    onClick={() => {
                      if (modal.type === 'delete') {
                        fetch(`/api/users/${modal.user._id}`, { method: 'DELETE' }).then(() => {
                          fetchUsers();
                          setModal({ type: null, user: null });
                        });
                      } else if (modal.type === 'reset_password') {
                        handleResetPassword();
                      } else {
                        handleAction(modal.user._id, 'ban', { status: modal.user.status === 'active' ? 'banned' : 'active' });
                      }
                    }}
                    className={`w-full text-white font-bold py-4 rounded-[14px] text-base hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100 ${modal.type === 'reset_password' ? 'bg-orange-500 shadow-[0_0_20px_rgba(249,115,22,0.3)]' : 'bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]'}`}
                  >
                    {actionLoading ? <Loader2 className="animate-spin" size={20} /> : 'Execute Action'}
                  </button>
                  <button
                    onClick={() => setModal({ type: null, user: null })}
                    className="w-full bg-white/5 text-outline font-bold py-3 rounded-[14px] text-sm hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {bulkModal.open && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBulkModal({ open: false, action: null })}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-[420px] glass-panel rounded-[24px] p-8 shadow-[0_0_100px_rgba(255,23,68,0.15)] overflow-hidden ${
                bulkModal.action === 'activate_all' ? 'border-emerald-500/30' : 'border-red-500/30'
              }`}
            >
              <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent ${
                bulkModal.action === 'activate_all' ? 'via-emerald-500' : 'via-red-500'
              } to-transparent`}></div>

              <button
                onClick={() => setBulkModal({ open: false, action: null })}
                className="absolute top-4 right-4 text-outline hover:text-primary transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex flex-col items-center text-center gap-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center border ${
                  bulkModal.action === 'activate_all'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-red-500/10 text-red-500 border-red-500/20'
                }`}>
                  {bulkModal.action === 'activate_all' ? <Power size={32} /> : <PowerOff size={32} />}
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className={`text-xl font-bold uppercase tracking-widest ${
                    bulkModal.action === 'activate_all' ? 'text-emerald-400' : 'text-red-500'
                  }`}>
                    {bulkModal.action === 'activate_all' ? 'Activate All Users' : 'Deactivate All Users'}
                  </h3>
                  <p className="text-xs text-on-surface-variant font-bold leading-relaxed max-w-[280px] uppercase">
                    This will {bulkModal.action === 'activate_all' ? 'activate' : 'suspend'} all <span className="text-on-surface">{users.length}</span> user accounts. Continue?
                  </p>
                </div>

                <div className="flex flex-col w-full gap-3">
                  <button
                    disabled={bulkLoading}
                    onClick={handleBulkAction}
                    className={`w-full font-bold py-4 rounded-[14px] text-base hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 ${
                      bulkModal.action === 'activate_all'
                        ? 'bg-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.3)]'
                        : 'bg-red-500 text-white shadow-[0_0_30px_rgba(239,68,68,0.3)]'
                    }`}
                  >
                    {bulkLoading ? <Loader2 className="animate-spin" size={20} /> : (
                      <>
                        {bulkModal.action === 'activate_all' ? <Power size={18} /> : <PowerOff size={18} />}
                        {bulkModal.action === 'activate_all' ? 'Activate All' : 'Deactivate All'}
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setBulkModal({ open: false, action: null })}
                    className="w-full bg-white/5 text-outline font-bold py-3 rounded-[14px] text-sm hover:bg-white/10 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      <AnimatePresence>
        {uidModal.open && uidModal.user && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setUidModal({ open: false, user: null })}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-[500px] glass-panel rounded-[24px] flex flex-col max-h-[80vh] border-primary/20 shadow-[0_0_100px_rgba(255,23,68,0.1)] overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>

              <div className="p-6 md:p-8 border-b border-white/5 flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <h3 className="text-xl font-bold text-on-surface tracking-tight">{uidModal.user.username}'s UIDs</h3>
                  <p className="text-[10px] font-bold text-outline uppercase tracking-widest">Total: {userUids.length}</p>
                </div>
                <button onClick={() => setUidModal({ open: false, user: null })} className="p-2 rounded-full hover:bg-white/5 transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 md:p-8 no-scrollbar">
                {uidsLoading ? (
                  <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-primary" size={40} />
                  </div>
                ) : userUids.length === 0 ? (
                  <div className="text-center py-20 italic text-on-surface-variant text-sm">
                    No UIDs created by this operator.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {userUids.map((uid) => (
                      <div key={uid._id} className="glass-panel-darker rounded-[14px] p-4 border border-white/5 flex items-center justify-between group">
                        <div className="flex flex-col">
                          <span className="text-sm font-mono font-bold text-on-surface">{uid.identifier}</span>
                          <span className="text-[9px] font-bold text-outline uppercase">{uid.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right flex flex-col">
                             <span className="text-[9px] font-bold text-outline uppercase leading-none">Expires</span>
                             <span className="text-[10px] font-bold text-primary">
                               {Math.max(0, Math.ceil((new Date(uid.expiresAt).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}d
                             </span>
                          </div>
                          <button
                            onClick={() => deleteUserUid(uid._id)}
                            className="p-2 rounded-[8px] text-outline hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
