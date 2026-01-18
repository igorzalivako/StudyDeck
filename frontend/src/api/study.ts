import apiClient from '.';
import type { 
  Card, 
  Review, 
  SubmitReviewRequest,
  ApiResponse 
} from '../types';

export const studyApi = {
  startSession: (deckId: string) =>
    apiClient.post<ApiResponse<null>>(`/decks/${deckId}/study/start`),
  
  getNextCard: (deckId: string) =>
    apiClient.get<ApiResponse<Card>>(`/decks/${deckId}/study/next-card`),
  
  submitReview: (deckId: string, data: SubmitReviewRequest) =>
    apiClient.post<ApiResponse<null>>(`/decks/${deckId}/study/review`, data),
  
  getDueCards: (deckId: string) =>
    apiClient.get<ApiResponse<Card[]>>(`/decks/${deckId}/study/due-cards`),
  
  getNewCards: (deckId: string, limit = 10) =>
    apiClient.get<ApiResponse<Card[]>>(`/decks/${deckId}/study/new-cards?limit=${limit}`),
  
  getCardReview: (deckId: string, cardId: string) =>
    apiClient.get<ApiResponse<Review>>(`/decks/${deckId}/study/cards/${cardId}/review`),
  
  resetProgress: (deckId: string) =>
    apiClient.post<ApiResponse<null>>(`/decks/${deckId}/study/reset`),
};