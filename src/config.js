// API Configuration
// Automatically detects environment:
// - Local dev: uses localhost:5000
// - Vercel/Production: uses relative URL (same domain)

const isDev = import.meta.env.DEV;

export const API_BASE = isDev ? 'http://localhost:5000' : '';

export const API = {
  health: `${API_BASE}/api/health`,
  unlock: `${API_BASE}/api/unlock`,
};
