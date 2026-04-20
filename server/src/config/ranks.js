// ── Rank System: shared constants used by both server models and client UI ────

export const RANK_INFO = {
  0:  { label: 'Guest',      emoji: '👻', color: '#6b7280', group: 'guest' },
  1:  { label: 'Newbie',     emoji: '🌱', color: '#9ca3af', group: 'user'  },
  2:  { label: 'Member',     emoji: '💬', color: '#60a5fa', group: 'user'  },
  3:  { label: 'Active',     emoji: '🔥', color: '#fb923c', group: 'user'  },
  4:  { label: 'Contributor',emoji: '🌟', color: '#fbbf24', group: 'user'  },
  5:  { label: 'Trusted',    emoji: '🧠', color: '#34d399', group: 'user'  },
  6:  { label: 'Elite',      emoji: '💎', color: '#a78bfa', group: 'user'  },
  7:  { label: 'Veteran',    emoji: '🏆', color: '#ec4899', group: 'user'  },
  8:  { label: 'Moderator',  emoji: '🛡️', color: '#60a5fa', group: 'staff' },
  9:  { label: 'Admin',      emoji: '⚙️', color: '#f472b6', group: 'staff' },
  10: { label: 'SuperAdmin', emoji: '👑', color: '#e879f9', group: 'staff' },
  11: { label: 'Owner',      emoji: '🧬', color: '#fbbf24', group: 'owner' },
};

export const getRankInfo = (rank) => RANK_INFO[rank] ?? RANK_INFO[1];

// ── Permissions derived from rank ──────────────────────────────────────────────
export const PERMISSIONS = {
  SEND_MESSAGE:    (rank) => rank >= 1,
  SEND_MEDIA:      (rank) => rank >= 3,
  CREATE_ROOM:     (rank) => rank >= 3,
  SEND_DM:         (rank) => rank >= 2,
  REACT:           (rank) => rank >= 3,
  PIN_MESSAGE:     (rank) => rank >= 4,
  KICK_VOTE:       (rank) => rank >= 5,
  CREATE_PRIVATE:  (rank) => rank >= 6,
  MODERATE:        (rank) => rank >= 8,
  ADMIN_PANEL:     (rank) => rank >= 9,
  SUPERADMIN:      (rank) => rank >= 10,
  OWNER:           (rank) => rank >= 11,
};

export const can = (user, permission) => {
  const rank = user?.rank ?? 0;
  const fn = PERMISSIONS[permission];
  return fn ? fn(rank) : false;
};
