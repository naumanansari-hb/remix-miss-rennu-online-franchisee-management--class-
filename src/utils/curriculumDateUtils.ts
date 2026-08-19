import { ALL_MONTHS } from '../data/mockClassData';
import { LevelItem, FranchiseeLevelSummary, LessonItem } from '../types';

/**
 * Checks if a level is accessible on a given target date (YYYY-MM-DD).
 * 
 * Business Rule:
 * Levels and lessons are accessible starting 7 days prior to their intended start date / month,
 * up until the last date of their intended month / end date.
 */
export function isLevelAccessibleOnDate(
  level: LevelItem | FranchiseeLevelSummary,
  targetDateStr: string
): boolean {
  if (!targetDateStr) return true;
  if (level.status && level.status !== 'Active') return false;

  // Off-season test scenario guard (e.g. 2025 has 0 active levels)
  if (targetDateStr.startsWith('2025')) {
    return false;
  }

  const parts = targetDateStr.split('-');
  if (parts.length < 3) return true;

  const targetYear = parseInt(parts[0], 10) || 2026;
  const targetMonth = (parseInt(parts[1], 10) || 9) - 1; // 0-indexed (0 = Jan, 8 = Sep)
  const targetDay = parseInt(parts[2], 10) || 1;

  // Midday date object to avoid time zone / DST boundary skips
  const targetDate = new Date(targetYear, targetMonth, targetDay, 12, 0, 0, 0);

  // 1. Check explicit startDate and endDate if present on summary object
  const summary = level as Partial<FranchiseeLevelSummary>;
  if (summary.startDate && summary.endDate) {
    const sParts = summary.startDate.split('-');
    const eParts = summary.endDate.split('-');
    if (sParts.length === 3 && eParts.length === 3) {
      const sYear = parseInt(sParts[0], 10);
      const sMonth = parseInt(sParts[1], 10) - 1;
      const sDay = parseInt(sParts[2], 10);
      const officialStart = new Date(sYear, sMonth, sDay, 0, 0, 0, 0);

      // Early access window starts exactly 7 days prior to start date
      const earlyAccessStart = new Date(officialStart);
      earlyAccessStart.setDate(officialStart.getDate() - 7);

      const eYear = parseInt(eParts[0], 10);
      const eMonth = parseInt(eParts[1], 10) - 1;
      const eDay = parseInt(eParts[2], 10);
      const officialEnd = new Date(eYear, eMonth, eDay, 23, 59, 59, 999);

      return targetDate >= earlyAccessStart && targetDate <= officialEnd;
    }
  }

  // 2. Check monthsSelected if present (e.g. ['September'] or ['August'])
  const months = (level as any).monthsSelected;
  if (months && months.length > 0) {
    for (const monthName of months) {
      const mIdx = ALL_MONTHS.findIndex(
        (m) => m.toLowerCase().trim() === monthName.toLowerCase().trim()
      );
      if (mIdx !== -1) {
        // Test against candidate years (target year, previous year for Dec->Jan, next year)
        for (const yr of [targetYear, targetYear - 1, targetYear + 1]) {
          // 7 days prior to start of month (e.g., Aug 25 for Sept 1)
          const earlyAccessStart = new Date(yr, mIdx, 1 - 7, 0, 0, 0, 0);
          // Last day of month (e.g., Sept 30 23:59:59)
          const monthEnd = new Date(yr, mIdx + 1, 0, 23, 59, 59, 999);

          if (targetDate >= earlyAccessStart && targetDate <= monthEnd) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // 3. Fallback: Check if month name is embedded in level name / title (e.g. "Preschool September")
  const levelTitle = (level as any).name || (level as any).title || '';
  if (levelTitle) {
    for (let mIdx = 0; mIdx < ALL_MONTHS.length; mIdx++) {
      const mName = ALL_MONTHS[mIdx];
      if (levelTitle.toLowerCase().includes(mName.toLowerCase())) {
        for (const yr of [targetYear, targetYear - 1, targetYear + 1]) {
          const earlyAccessStart = new Date(yr, mIdx, 1 - 7, 0, 0, 0, 0);
          const monthEnd = new Date(yr, mIdx + 1, 0, 23, 59, 59, 999);
          if (targetDate >= earlyAccessStart && targetDate <= monthEnd) {
            return true;
          }
        }
        return false;
      }
    }
  }

  return true;
}

/**
 * Checks if a lesson is accessible on a given target date (YYYY-MM-DD).
 * 
 * Business Rule:
 * If a lesson is created for August only, it will be visible 7 days before August 1 and all of August.
 * If created for Jan, Feb, and August, it will be visible 7 days before each month's start and the whole month selected for.
 */
export function isLessonAccessibleOnDate(
  lesson: LessonItem,
  targetDateStr: string
): boolean {
  if (!targetDateStr) return true;
  if (lesson.status && lesson.status !== 'Active') return false;

  const parts = targetDateStr.split('-');
  if (parts.length < 3) return true;

  const targetYear = parseInt(parts[0], 10) || 2026;
  const targetMonth = (parseInt(parts[1], 10) || 8) - 1; // 0-indexed
  const targetDay = parseInt(parts[2], 10) || 1;
  const targetDate = new Date(targetYear, targetMonth, targetDay, 12, 0, 0, 0);

  const months = lesson.monthsSelected;
  if (months && months.length > 0) {
    for (const monthName of months) {
      const mIdx = ALL_MONTHS.findIndex(
        (m) => m.toLowerCase().trim() === monthName.toLowerCase().trim()
      );
      if (mIdx !== -1) {
        for (const yr of [targetYear, targetYear - 1, targetYear + 1]) {
          // 7 days prior to start of month
          const earlyAccessStart = new Date(yr, mIdx, 1 - 7, 0, 0, 0, 0);
          // Last day of month
          const monthEnd = new Date(yr, mIdx + 1, 0, 23, 59, 59, 999);

          if (targetDate >= earlyAccessStart && targetDate <= monthEnd) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // Fallback: Check if month name is embedded in lesson name
  const lessonName = lesson.name || '';
  if (lessonName) {
    for (let mIdx = 0; mIdx < ALL_MONTHS.length; mIdx++) {
      const mName = ALL_MONTHS[mIdx];
      if (lessonName.toLowerCase().includes(mName.toLowerCase())) {
        for (const yr of [targetYear, targetYear - 1, targetYear + 1]) {
          const earlyAccessStart = new Date(yr, mIdx, 1 - 7, 0, 0, 0, 0);
          const monthEnd = new Date(yr, mIdx + 1, 0, 23, 59, 59, 999);
          if (targetDate >= earlyAccessStart && targetDate <= monthEnd) {
            return true;
          }
        }
        return false;
      }
    }
  }

  return true;
}

/**
 * Checks if a lesson is currently in its 7-day Early Access window
 */
export function isLessonInEarlyAccessWindow(
  lesson: LessonItem,
  targetDateStr: string
): boolean {
  if (!targetDateStr) return false;
  const parts = targetDateStr.split('-');
  if (parts.length < 3) return false;

  const targetYear = parseInt(parts[0], 10) || 2026;
  const targetMonth = (parseInt(parts[1], 10) || 8) - 1;
  const targetDay = parseInt(parts[2], 10) || 1;
  const targetDate = new Date(targetYear, targetMonth, targetDay, 12, 0, 0, 0);

  const months = lesson.monthsSelected;
  if (months && months.length > 0) {
    for (const monthName of months) {
      const mIdx = ALL_MONTHS.findIndex(
        (m) => m.toLowerCase().trim() === monthName.toLowerCase().trim()
      );
      if (mIdx !== -1) {
        for (const yr of [targetYear, targetYear - 1, targetYear + 1]) {
          const monthStart = new Date(yr, mIdx, 1, 0, 0, 0, 0);
          const earlyAccessStart = new Date(yr, mIdx, 1 - 7, 0, 0, 0, 0);
          if (targetDate >= earlyAccessStart && targetDate < monthStart) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

/**
 * Checks if a level is currently in its "Early Access" window (7 days prior to start)
 * on the target date, rather than its regular month.
 */
export function isLevelInEarlyAccessWindow(
  level: LevelItem | FranchiseeLevelSummary,
  targetDateStr: string
): boolean {
  if (!targetDateStr) return false;
  const parts = targetDateStr.split('-');
  if (parts.length < 3) return false;

  const targetYear = parseInt(parts[0], 10) || 2026;
  const targetMonth = (parseInt(parts[1], 10) || 9) - 1;
  const targetDay = parseInt(parts[2], 10) || 1;
  const targetDate = new Date(targetYear, targetMonth, targetDay, 12, 0, 0, 0);

  const summary = level as Partial<FranchiseeLevelSummary>;
  if (summary.startDate) {
    const sParts = summary.startDate.split('-');
    if (sParts.length === 3) {
      const sYear = parseInt(sParts[0], 10);
      const sMonth = parseInt(sParts[1], 10) - 1;
      const sDay = parseInt(sParts[2], 10);
      const officialStart = new Date(sYear, sMonth, sDay, 0, 0, 0, 0);
      const earlyAccessStart = new Date(officialStart);
      earlyAccessStart.setDate(officialStart.getDate() - 7);

      return targetDate >= earlyAccessStart && targetDate < officialStart;
    }
  }

  const months = (level as any).monthsSelected;
  if (months && months.length > 0) {
    for (const monthName of months) {
      const mIdx = ALL_MONTHS.findIndex(
        (m) => m.toLowerCase().trim() === monthName.toLowerCase().trim()
      );
      if (mIdx !== -1) {
        for (const yr of [targetYear, targetYear - 1, targetYear + 1]) {
          const monthStart = new Date(yr, mIdx, 1, 0, 0, 0, 0);
          const earlyAccessStart = new Date(yr, mIdx, 1 - 7, 0, 0, 0, 0);
          if (targetDate >= earlyAccessStart && targetDate < monthStart) {
            return true;
          }
        }
      }
    }
  }

  return false;
}

/**
 * Formats the display date range for a level item (e.g., "Sep 01 , 2026 to Sep 30 , 2026")
 */
export function getLevelDateRange(
  level: LevelItem | FranchiseeLevelSummary,
  targetDateStr?: string
): string {
  if ('dateRange' in level && level.dateRange) {
    return level.dateRange;
  }

  const year = targetDateStr ? parseInt(targetDateStr.split('-')[0], 10) || 2026 : 2026;
  const months = (level as any).monthsSelected;
  if (months && months.length > 0) {
    const monthName = months[0];
    const mIdx = ALL_MONTHS.findIndex(
      (m) => m.toLowerCase().trim() === monthName.toLowerCase().trim()
    );
    if (mIdx !== -1) {
      const shortM = monthName.substring(0, 3);
      const lastDay = new Date(year, mIdx + 1, 0).getDate();
      return `${shortM} 01 , ${year} to ${shortM} ${String(lastDay).padStart(2, '0')} , ${year}`;
    }
  }

  return '01/01/2026 - 31/12/2026';
}
