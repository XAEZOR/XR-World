// Client-side rank constants (mirrors server/src/config/ranks.js)

export const RANK_INFO = {
  0:  { label: 'Guest',       emoji: '👻', color: '#6b7280', group: 'guest' },
  1:  { label: 'Newbie',      emoji: '🌱', color: '#9ca3af', group: 'user'  },
  2:  { label: 'Member',      emoji: '💬', color: '#60a5fa', group: 'user'  },
  3:  { label: 'Active',      emoji: '🔥', color: '#fb923c', group: 'user'  },
  4:  { label: 'Contributor', emoji: '🌟', color: '#fbbf24', group: 'user'  },
  5:  { label: 'Trusted',     emoji: '🧠', color: '#34d399', group: 'user'  },
  6:  { label: 'Elite',       emoji: '💎', color: '#a78bfa', group: 'user'  },
  7:  { label: 'Veteran',     emoji: '🏆', color: '#ec4899', group: 'user'  },
  8:  { label: 'Moderator',   emoji: '🛡️', color: '#60a5fa', group: 'staff' },
  9:  { label: 'Admin',       emoji: '⚙️', color: '#f472b6', group: 'staff' },
  10: { label: 'SuperAdmin',  emoji: '👑', color: '#e879f9', group: 'staff' },
  11: { label: 'Owner',       emoji: '🧬', color: '#fbbf24', group: 'owner' },
};

export const getRankInfo = (rank) => RANK_INFO[rank] ?? RANK_INFO[1];

export const RANK_GROUPS = [
  { key: 'owner', label: 'Owner', ranks: [11] },
  { key: 'staff', label: 'Staff', ranks: [9, 10] },
  { key: 'moderator', label: 'Moderators', ranks: [8] },
  { key: 'veteran', label: 'Veterans', ranks: [7] },
  { key: 'elite', label: 'Elite', ranks: [6] },
  { key: 'trusted', label: 'Trusted', ranks: [5] },
  { key: 'user', label: 'Members', ranks: [1, 2, 3, 4] },
  { key: 'guest', label: 'Guests', ranks: [0] },
];
