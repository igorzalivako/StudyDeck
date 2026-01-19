import apiClient from '.';
import type { 
  DeckShare, 
  ShareDeckRequest, 
  UpdatePermissionRequest,
  AccessCheckResponse,
  ApiResponse, 
  Deck
} from '../types';

export const sharesApi = {
  shareDeck: (deckId: string, data: ShareDeckRequest) =>
    apiClient.post<ApiResponse<null>>(`/decks/${deckId}/shares/users`, data),
  
  updatePermission: (deckId: string, targetUserId: string, data: UpdatePermissionRequest) =>
    apiClient.put<ApiResponse<null>>(`/decks/${deckId}/shares/users/${targetUserId}`, data),
  
  removeShare: (deckId: string, targetUserId: string) =>
    apiClient.delete<ApiResponse<null>>(`/decks/${deckId}/shares/users/${targetUserId}`),
  
  makePublic: (deckId: string) =>
    apiClient.post<ApiResponse<null>>(`/decks/${deckId}/shares/make-public`),
  
  makePrivate: (deckId: string) =>
    apiClient.post<ApiResponse<null>>(`/decks/${deckId}/shares/make-private`),
  
  getShares: (deckId: string) =>
    apiClient.get<ApiResponse<DeckShare[]>>(`/decks/${deckId}/shares/shared-with`),
  
  checkAccess: (deckId: string) =>
    apiClient.get<ApiResponse<AccessCheckResponse>>(`/decks/${deckId}/shares/check-access`),
  
  getSharedWithMe: () =>
    apiClient.get<ApiResponse<Deck[]>>('/shares/me'),
};