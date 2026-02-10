// Constants para URLs e valores do frontend

const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:3000`;
  }
  return 'http://localhost:3000';
};

export const API_BASE_URL = getApiBaseUrl();
export const BASE_URL = window.location.origin;

// URLs de navegação
export const URLS = {
  AUTH: '../auth/auth.html',
  DASHBOARD: '../dashboard/dashboard.html'
};

// Valores de layout
export const LAYOUT = {
  SIDEBAR_WIDTH: 280,
  SIDEBAR_COLLAPSED_WIDTH: 80,
  ITEMS_PER_PAGE: 5
};

// Z-index values
export const Z_INDEX = {
  SIDEBAR: 100,
  DROPDOWN: 200,
  MODAL: 300,
  TOAST: 400
};

// Cores principais
export const COLORS = {
  PRIMARY: '#4F46E5',
  SECONDARY: '#7C3AED',
  TEXT: '#374151',
  TEXT_MUTED: '#6B7280',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  DANGER: '#ef4444'
};

// Tempos de transição
export const TRANSITIONS = {
  FAST: '0.15s ease',
  NORMAL: '0.2s ease',
  SLOW: '0.3s ease'
};
