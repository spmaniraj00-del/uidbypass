'use client';

import { useState, useEffect, useCallback } from 'react';

export function useUids() {
  const [uids, setUids] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, expired: 0, successRate: '0.0' });
  const [loading, setLoading] = useState(true);

  const fetchUids = async () => {
    try {
      const res = await fetch('/api/uids');
      const data = await res.json();
      if (data.success) setUids(data.data);
    } catch (error) {
      console.error('Failed to fetch UIDs', error);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      if (data.success) setStats(data.data);
    } catch (error) {
      console.error('Failed to fetch stats', error);
    }
  };

  const refresh = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchUids(), fetchStats()]);
    setLoading(false);
  }, []);

  const createUid = async (uidData: any) => {
    try {
      const res = await fetch('/api/uids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(uidData),
      });
      const data = await res.json();
      if (data.success) {
        await refresh();
      }
      return data;
    } catch (error) {
      console.error('Failed to create UID', error);
      return { success: false };
    }
  };

  const deleteUid = async (id: string) => {
    try {
      const res = await fetch(`/api/uids/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        await refresh();
      }
      return data;
    } catch (error) {
      console.error('Failed to delete UID', error);
      return { success: false };
    }
  };

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { uids, stats, loading, createUid, deleteUid, refresh };
}
