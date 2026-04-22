// Client-side rank constants (mirrors server/src/config/ranks.js)
import guestIcon from '../../assets/images/ranks/guest.png';
import newbieIcon from '../../assets/images/ranks/newbie.png';
import memberIcon from '../../assets/images/ranks/member.png';
import activeIcon from '../../assets/images/ranks/active.png';
import contributorIcon from '../../assets/images/ranks/contributor.png';
import trustedIcon from '../../assets/images/ranks/trusted.png';
import eliteIcon from '../../assets/images/ranks/elite.png';
import veteranIcon from '../../assets/images/ranks/veteran.png';
import moderatorIcon from '../../assets/images/ranks/moderator.png';
import adminIcon from '../../assets/images/ranks/admin.png';
import superadminIcon from '../../assets/images/ranks/superadmin.png';
import ownerIcon from '../../assets/images/ranks/owner.png';

export const RANK_INFO = {
  0:  { label: 'Guest',       emoji: '👻', color: '#6b7280', group: 'guest', icon: guestIcon },
  1:  { label: 'Newbie',      emoji: '🌱', color: '#9ca3af', group: 'user',  icon: newbieIcon },
  2:  { label: 'Member',      emoji: '💬', color: '#60a5fa', group: 'user',  icon: memberIcon },
  3:  { label: 'Active',      emoji: '🔥', color: '#fb923c', group: 'user',  icon: activeIcon },
  4:  { label: 'Contributor', emoji: '🌟', color: '#fbbf24', group: 'user',  icon: contributorIcon },
  5:  { label: 'Trusted',     emoji: '🧠', color: '#34d399', group: 'user',  icon: trustedIcon },
  6:  { label: 'Elite',       emoji: '💎', color: '#a78bfa', group: 'user',  icon: eliteIcon },
  7:  { label: 'Veteran',     emoji: '🏆', color: '#ec4899', group: 'user',  icon: veteranIcon },
  8:  { label: 'Moderator',   emoji: '🛡️', color: '#60a5fa', group: 'staff', icon: moderatorIcon },
  9:  { label: 'Admin',       emoji: '⚙️', color: '#f472b6', group: 'staff', icon: adminIcon },
  10: { label: 'SuperAdmin',  emoji: '👑', color: '#e879f9', group: 'staff', icon: superadminIcon },
  11: { label: 'Owner',       emoji: '🧬', color: '#fbbf24', group: 'owner', icon: ownerIcon },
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
