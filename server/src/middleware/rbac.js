/**
 * RBAC Middleware
 * Rank levels: 0=Guest, 1-7=User, 8=Mod, 9=SrMod, 10=Admin, 11=SuperAdmin
 */

/** Require minimum rank */
export const requireRank = (minRank) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
  if (req.user.rank < minRank) {
    return res.status(403).json({
      error: 'Insufficient rank',
      required: minRank,
      current: req.user.rank,
    });
  }
  next();
};

/** Require exact rank (useful for super-admin only) */
export const requireExactRank = (rank) => (req, res, next) => {
  if (!req.user || req.user.rank !== rank) {
    return res.status(403).json({ error: 'Access denied' });
  }
  next();
};

/** Convenience shortcuts */
export const requireUser = requireRank(1);
export const requireMod = requireRank(8);
export const requireAdmin = requireRank(10);
export const requireSuperAdmin = requireRank(11);

/** Check user is not banned */
export const requireNotBanned = (req, res, next) => {
  if (req.user?.isBanned) {
    return res.status(403).json({ error: 'You are banned', code: 'BANNED' });
  }
  next();
};
