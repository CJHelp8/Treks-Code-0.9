export interface UserStats {
  /** Total active seconds spent inside Treks Code */
  totalSeconds: number;
  /** Cumulative Scott credits ever spent (never resets every 24h) */
  totalCreditsSpent: number;
  /** Total messages/prompts completed with Scott */
  totalAiPrompts: number;
  /** Total manual or project save actions */
  totalSaves: number;
  /** Total visits/sessions opened */
  sessionsCount: number;
  /** Timestamp of first recorded visit */
  firstVisitAt: number;
}

const STATS_KEY_PREFIX = 'treks_user_stats_v1_';

function getStatsKey(userId?: string | null): string {
  return `${STATS_KEY_PREFIX}${userId ? userId : 'guest'}`;
}

export function createDefaultUserStats(now = Date.now()): UserStats {
  return {
    totalSeconds: 0,
    totalCreditsSpent: 0,
    totalAiPrompts: 0,
    totalSaves: 0,
    sessionsCount: 1,
    firstVisitAt: now,
  };
}

function safeInt(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(0, Math.floor(value));
}

export function loadUserStats(userId?: string | null): UserStats {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(getStatsKey(userId));
    if (!raw) return createDefaultUserStats(now);
    const parsed = JSON.parse(raw) as Partial<UserStats> | null;
    if (!parsed || typeof parsed !== 'object') return createDefaultUserStats(now);
    return {
      totalSeconds: safeInt(parsed.totalSeconds, 0),
      totalCreditsSpent: safeInt(parsed.totalCreditsSpent, 0),
      totalAiPrompts: safeInt(parsed.totalAiPrompts, 0),
      totalSaves: safeInt(parsed.totalSaves, 0),
      sessionsCount: Math.max(1, safeInt(parsed.sessionsCount, 1)),
      firstVisitAt:
        typeof parsed.firstVisitAt === 'number' &&
        Number.isFinite(parsed.firstVisitAt) &&
        parsed.firstVisitAt > 0
          ? parsed.firstVisitAt
          : now,
    };
  } catch {
    return createDefaultUserStats(now);
  }
}

export function saveUserStats(stats: UserStats, userId?: string | null): void {
  try {
    localStorage.setItem(getStatsKey(userId), JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordNewSession(userId?: string | null): UserStats {
  const current = loadUserStats(userId);
  const next: UserStats = {
    ...current,
    sessionsCount: current.sessionsCount + 1,
  };
  saveUserStats(next, userId);
  return next;
}

export interface UserLevelInfo {
  level: number;
  title: string;
  xp: number;
  levelStartXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

const LEVEL_TITLES: {minLevel: number; title: string}[] = [
  {minLevel: 1, title: 'Iniciante'},
  {minLevel: 2, title: 'Aprendiz'},
  {minLevel: 3, title: 'Explorador'},
  {minLevel: 5, title: 'Construtor'},
  {minLevel: 8, title: 'Criador'},
  {minLevel: 12, title: 'Arquiteto'},
  {minLevel: 16, title: 'Especialista'},
  {minLevel: 22, title: 'Mestre'},
  {minLevel: 30, title: 'Lenda'},
];

function getLevelTitle(level: number): string {
  let chosen = LEVEL_TITLES[0].title;
  for (const entry of LEVEL_TITLES) {
    if (level >= entry.minLevel) chosen = entry.title;
  }
  return chosen;
}

/**
 * Total XP required to reach `level` (level 1 starts at 0 XP).
 * Smooth quadratic ramp so early levels feel rewarding and later levels show mastery.
 */
function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  const n = level - 1;
  return 100 * n + 50 * n * (n - 1);
}

export function computeUserLevel(stats: UserStats, projectsCount: number): UserLevelInfo {
  const minutes = Math.floor(stats.totalSeconds / 60);
  const xp =
    minutes * 5 +
    Math.min(100000, stats.totalCreditsSpent) * 1 +
    stats.totalAiPrompts * 20 +
    stats.totalSaves * 10 +
    Math.max(0, projectsCount) * 35 +
    Math.max(0, stats.sessionsCount - 1) * 8;

  let level = 1;
  while (level < 99 && xp >= xpForLevel(level + 1)) {
    level++;
  }
  const levelStartXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const span = Math.max(1, nextLevelXp - levelStartXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round(((xp - levelStartXp) / span) * 100)));

  return {
    level,
    title: getLevelTitle(level),
    xp,
    levelStartXp,
    nextLevelXp,
    progressPercent,
  };
}

export function formatDurationPt(totalSeconds: number): string {
  const sec = Math.max(0, Math.floor(totalSeconds));
  if (sec < 60) {
    return `${sec}s`;
  }
  const totalMinutes = Math.floor(sec / 60);
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours < 24) {
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export function formatMemberSince(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return 'Hoje';
  }
}
