// general types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

// authentication
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
}

export interface RefreshTokenRequest {
  accessToken: string;
  refreshToken: string;
}

// decks
export interface Deck {
  id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  createdAt: string;
  cardCount: number;
  ownerId?: string;
}

export interface CreateDeckRequest {
  title: string;
  description?: string;
  isPublic: boolean;
}

export interface UpdateDeckRequest {
  title: string;
  description?: string;
  isPublic: boolean;
}

export interface DeckResponse extends Deck {}

// cards
export enum CardDifficulty {
  Easy = 0,
  Normal = 1,
  Hard = 2
}

export interface Card {
  id: string;
  deckId: string;
  frontText: string;
  backText: string;
  example?: string;
  mediaUrl?: string;
  difficulty: CardDifficulty;
  createdAt: string;
}

export interface CreateCardRequest {
  frontText: string;
  backText: string;
  example?: string;
  mediaUrl?: string;
}

export interface UpdateCardRequest {
  frontText: string;
  backText: string;
  example?: string;
  mediaUrl?: string;
}

export interface MoveCardRequest {
  targetDeckId: string;
}

export interface ChangeDifficultyRequest {
  difficulty: CardDifficulty;
}

// study
export interface Review {
  id: string;
  userId: string;
  cardId: string;
  lastReviewedAt?: string;
  nextReviewAt: string;
  repetitions: number;
  easeFactor: number;
  intervalDays: number;
}

export interface SubmitReviewRequest {
  deckId: string;
  cardId: string;
  quality: number; // 0-5
}

export interface StudyProgress {
  totalCards: number;
  dueCards: number;
  newCards: number;
  lastStudied?: string;
}

// Шаринг
export enum DeckPermission {
  Read = 0,
  Edit = 1,
  Owner = 2
}

export interface DeckShare {
  id: string;
  deckId: string;
  sharedWithUserId: string;
  permission: DeckPermission;
}

export interface ShareDeckRequest {
  targetUserId: string;
  permission: DeckPermission;
}

export interface UpdatePermissionRequest {
  newPermission: DeckPermission;
}

export interface AccessCheckResponse {
  canAccess: boolean;
  canEdit: boolean;
}

export interface ShareResponse {
  id: string;
  sharedWithUserId: string;
  permission: DeckPermission;
}

export interface StudyStats {
  dueCards: number;
  totalStudyTime: number; // в минутах
  retentionRate: number;
  studiedToday: number;
  deckStats: DeckStudyStats[];
}

export interface DeckStudyStats {
  deckId: string;
  deckTitle: string;
  dueCards: number;
  newCards: number;
  totalCards: number;
  studiedToday: number;
  lastStudied?: string;
}

export interface StudySession {
  id: string;
  deckId: string;
  userId: string;
  startTime: string;
  endTime?: string;
  cardsStudied: number;
  correctAnswers: number;
  totalTime: number; // minutes
}