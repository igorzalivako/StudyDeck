import apiClient from '.';
import type { 
  Deck, 
  CreateDeckRequest, 
  UpdateDeckRequest,
  ApiResponse 
} from '../types';

export const decksApi = {
  getDecks: (page = 1, pageSize = 20) =>
    apiClient.get<ApiResponse<Deck[]>>(`/decks/my?page=${page}&pageSize=${pageSize}`),
  
  getPublicDecks: (page = 1, pageSize = 20) =>
    apiClient.get<ApiResponse<Deck[]>>(`/decks/public?page=${page}&pageSize=${pageSize}`),
  
  getDeck: (id: string) =>
    apiClient.get<ApiResponse<Deck>>(`/decks/${id}`),
  
  createDeck: (data: CreateDeckRequest) =>
    apiClient.post<ApiResponse<Deck>>('/decks', data),
  
  updateDeck: (id: string, data: UpdateDeckRequest) =>
    apiClient.put<ApiResponse<Deck>>(`/decks/${id}`, data),
  
  deleteDeck: (id: string) =>
    apiClient.delete<ApiResponse<null>>(`/decks/${id}`),
  
  getCardCount: (id: string) =>
    apiClient.get<ApiResponse<number>>(`/decks/${id}/card-count`),
};