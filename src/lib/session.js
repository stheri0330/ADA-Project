// Remembers who is logged in.
// On the web it saves the id in the browser (localStorage), so refreshing the page
// keeps you logged in. Logging out clears it.

// Address of the backend server. On a phone, use your computer's IP instead of localhost,
// e.g. "http://192.168.40.206:3000"
export const API_URL = "http://localhost:3000";

const STORAGE_KEY = "userId";

// localStorage only exists on the web, so check for it first
const hasStorage = typeof localStorage !== "undefined";

let currentUserId = null;

if (hasStorage) {
  const saved = localStorage.getItem(STORAGE_KEY);
  currentUserId = saved ? Number(saved) : null;
}

export function setUserId(id) {
  currentUserId = id;

  if (hasStorage) {
    if (id === null) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, String(id));
    }
  }
}

export function getUserId() {
  return currentUserId;
}
