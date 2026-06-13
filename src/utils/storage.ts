export function saveGame<T>(key: string, state: T): void {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(key, serialized);
  } catch (e) {
    console.error('Failed to save game state:', e);
  }
}

export function loadGame<T>(key: string): T | null {
  try {
    const serialized = localStorage.getItem(key);
    if (serialized === null) {
      return null;
    }
    return JSON.parse(serialized) as T;
  } catch (e) {
    console.error('Failed to load game state:', e);
    return null;
  }
}

export function removeGame(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.error('Failed to remove game state:', e);
  }
}
