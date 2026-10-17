import { SavedHistoryItem } from '@/types';

const STORAGE_KEY = 'kisan_user_history';

/**
 * Saves a history item to local storage and syncs to Supabase /api/history if authenticated
 */
export async function saveUserHistoryItem(item: SavedHistoryItem): Promise<void> {
  // 1. Save locally for instant offline feedback
  try {
    const existing: SavedHistoryItem[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    // Prevent duplicate IDs
    const filtered = existing.filter(i => i.id !== item.id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([item, ...filtered]));
  } catch (err) {
    console.warn("Failed to save history item to localStorage:", err);
  }

  // 2. Sync to Supabase server session
  try {
    await fetch('/api/history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: item.type,
        title: item.title,
        data: item.data,
      }),
    });
  } catch {
    // Silent fail if offline or unauthenticated
  }
}

/**
 * Loads unified history from /api/history (Supabase) if authenticated, merging with local storage
 */
export async function fetchUserHistory(): Promise<SavedHistoryItem[]> {
  let localItems: SavedHistoryItem[] = [];
  try {
    localItems = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {}

  try {
    const res = await fetch('/api/history');
    if (res.ok) {
      const data = await res.json();
      if (data.authenticated && Array.isArray(data.items)) {
        // Merge server items with local items, deduplicating by ID
        const seenIds = new Set(data.items.map((i: SavedHistoryItem) => i.id));
        const unsyncedLocal = localItems.filter(i => !seenIds.has(i.id));
        const merged = [...data.items, ...unsyncedLocal];
        merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        // Update local storage cache
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        } catch {}
        return merged;
      }
    }
  } catch {
    // Offline or server unreachable
  }

  return localItems;
}

/**
 * Deletes a single history item locally and from Supabase
 */
export async function deleteUserHistoryItem(id: string, type?: string): Promise<void> {
  // 1. Remove from local storage
  try {
    const existing: SavedHistoryItem[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const updated = existing.filter(i => i.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {}

  // 2. Call server DELETE
  try {
    const url = new URL('/api/history', window.location.origin);
    url.searchParams.set('id', id);
    if (type) url.searchParams.set('type', type);
    await fetch(url.toString(), { method: 'DELETE' });
  } catch {}
}

/**
 * Clears all history records locally and from Supabase
 */
export async function clearAllUserHistory(): Promise<void> {
  // 1. Clear local storage
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}

  // 2. Call server clearAll
  try {
    await fetch('/api/history?clearAll=true', { method: 'DELETE' });
  } catch {}
}
