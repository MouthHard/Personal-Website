import { ref } from 'vue';

const STORAGE_KEY = 'landscape-search-history';
/** 旧版分类页内联实现使用过的键，仅用于一次性迁移 */
const LEGACY_STORAGE_KEY = 'landscape_search_history';
const MAX_HISTORY = 50;

const history = ref<string[]>([]);

function loadHistory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      history.value = Array.isArray(parsed) ? parsed : [];
      return;
    }

    // 把旧键里的历史迁到统一键，避免用户两处记录各看一半
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (Array.isArray(parsed)) {
        history.value = parsed.filter(
          (item): item is string => typeof item === 'string',
        );
        saveHistory();
      }
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch {
    history.value = [];
  }
}

function saveHistory() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value));
  } catch {
    // ignore
  }
}

loadHistory();

export function useSearchHistory() {
  const addHistory = (keyword: string) => {
    const trimmed = keyword.trim();
    if (!trimmed) return;
    history.value = [
      trimmed,
      ...history.value.filter((h) => h !== trimmed),
    ].slice(0, MAX_HISTORY);
    saveHistory();
  };

  const removeHistory = (keyword: string) => {
    history.value = history.value.filter((h) => h !== keyword);
    saveHistory();
  };

  const removeHistoryAt = (index: number) => {
    history.value.splice(index, 1);
    saveHistory();
  };

  const clearHistory = () => {
    history.value = [];
    saveHistory();
  };

  return {
    history,
    addHistory,
    removeHistory,
    removeHistoryAt,
    clearHistory,
  };
}
