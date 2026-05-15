export const stats = [
  { title: 'Total Bypass', value: '1,284', change: '+12%', iconName: 'Activity' },
  { title: 'Active Sessions', value: '432', change: '+5%', iconName: 'Users' },
  { title: 'Security Level', value: 'ULTRA', iconName: 'ShieldCheck' },
  { title: 'Success Rate', value: '99.9%', change: '+0.1%', iconName: 'TrendingUp' },
];

export const recentUids = [
  { id: 'UID-8829-X', name: 'Alpha Prime', status: 'active' as const, device: 'desktop' as const, lastUsed: '2 mins ago' },
  { id: 'UID-4410-Z', name: 'Ghost Rider', status: 'pending' as const, device: 'mobile' as const, lastUsed: '15 mins ago' },
  { id: 'UID-9921-A', name: 'Shadow Protocol', status: 'active' as const, device: 'web' as const, lastUsed: '1 hour ago' },
  { id: 'UID-2231-B', name: 'Cyber Hunter', status: 'revoked' as const, device: 'desktop' as const, lastUsed: '2 days ago' },
];

export const activityLogs = [
  { id: 1, uid: 'UID-9921-A', action: 'bypass sequence initiated', server: 'Global-Server-04', time: '14:21:12', status: 'SUCCESS' },
  { id: 2, uid: 'UID-8829-X', action: 'session heartbeat', server: 'Local-Node-01', time: '14:18:05', status: 'ACTIVE' },
  { id: 3, uid: 'UID-4410-Z', action: 'encryption handshake', server: 'Secure-Relay-09', time: '14:15:33', status: 'PENDING' },
  { id: 4, uid: 'UID-2231-B', action: 'access revocation', server: 'Auth-Core', time: '14:10:01', status: 'REVOKED' },
];
