// Remembers who is logged in while the app is open.
// (Simple version: it resets if the page is refreshed or the app is closed.)

// Address of the backend server. On a phone, use your computer's IP instead of localhost,
// e.g. "http://192.168.40.206:3000"
export const API_URL = "http://localhost:3000";

let currentUserId = null;

export function setUserId(id) {
  currentUserId = id;
}

export function getUserId() {
  return currentUserId;
}
