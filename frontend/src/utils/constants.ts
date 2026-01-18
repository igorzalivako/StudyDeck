export const APP_NAME = 'StudyDeck';

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  USER: 'user',
  THEME_MODE: 'theme-mode',
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  DECKS: '/decks',
  DECK_DETAIL: (id: string) => `/decks/${id}`,
  DECK_STUDY: (id: string) => `/decks/${id}/study`,
  STUDY: '/study',
  SETTINGS: '/settings',
};

export const STUDY_CONFIG = {
  DEFAULT_QUALITY: 3,
  MIN_QUALITY: 0,
  MAX_QUALITY: 5,
  SM2_CONSTANTS: {
    EASE_FACTOR: 2.5,
    MIN_EASE_FACTOR: 1.3,
  },
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  DEFAULT_PAGE: 1,
};

export const VALIDATION = {
  EMAIL_REGEX: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
  PASSWORD_MIN_LENGTH: 6,
  DISPLAY_NAME_MIN_LENGTH: 2,
  DISPLAY_NAME_MAX_LENGTH: 50,
  DECK_TITLE_MAX_LENGTH: 100,
  DECK_DESCRIPTION_MAX_LENGTH: 500,
  CARD_TEXT_MAX_LENGTH: 1000,
  CARD_EXAMPLE_MAX_LENGTH: 2000,
};