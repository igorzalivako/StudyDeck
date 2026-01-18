import apiClient from '.';
import type { 
  Card, 
  CreateCardRequest, 
  UpdateCardRequest,
  MoveCardRequest,
  ChangeDifficultyRequest,
  ApiResponse 
} from '../types';

export const cardsApi = {
  getCards: (deckId: string) =>
    apiClient.get<ApiResponse<Card[]>>(`/decks/${deckId}/cards`),
  
  getCard: (deckId: string, cardId: string) =>
    apiClient.get<ApiResponse<Card>>(`/decks/${deckId}/cards/${cardId}`),
  
  createCard: (deckId: string, data: CreateCardRequest) =>
    apiClient.post<ApiResponse<Card>>(`/decks/${deckId}/cards`, data),
  
  updateCard: (deckId: string, cardId: string, data: UpdateCardRequest) =>
    apiClient.put<ApiResponse<Card>>(`/decks/${deckId}/cards/${cardId}`, data),
  
  deleteCard: (deckId: string, cardId: string) =>
    apiClient.delete<ApiResponse<null>>(`/decks/${deckId}/cards/${cardId}`),
  
  moveCard: (deckId: string, cardId: string, data: MoveCardRequest) =>
    apiClient.post<ApiResponse<null>>(`/decks/${deckId}/cards/${cardId}/move`, data),
  
  searchCards: (deckId: string, query: string) =>
    apiClient.get<ApiResponse<Card[]>>(`/decks/${deckId}/cards/search?query=${query}`),
  
  changeDifficulty: (deckId: string, cardId: string, data: ChangeDifficultyRequest) =>
    apiClient.patch<ApiResponse<Card>>(`/decks/${deckId}/cards/${cardId}/difficulty`, data),
};