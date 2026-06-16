
const RECENT_MODULES_KEY = 'isovist_recent_modules';

export const getRecentModulesIds = (): string[] => {
  const stored = localStorage.getItem(RECENT_MODULES_KEY);
  if (!stored) return [];
  try {
    const ids = JSON.parse(stored);
    return Array.isArray(ids) ? ids : [];
  } catch (e) {
    return [];
  }
};

export const addRecentModuleId = (moduleId: string) => {
  const recent = getRecentModulesIds();
  // Remove if already exists to move it to frontend
  const updated = [moduleId, ...recent.filter(id => id !== moduleId)].slice(0, 3);
  localStorage.setItem(RECENT_MODULES_KEY, JSON.stringify(updated));
};
