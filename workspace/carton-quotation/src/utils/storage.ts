const STORAGE_KEYS = {
  TEMPLATES: 'carton_templates',
  QUOTATIONS: 'carton_quotations',
  SETTINGS: 'carton_settings',
};

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Storage save failed:', e);
  }
}

export { STORAGE_KEYS };