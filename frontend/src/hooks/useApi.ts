import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { decksApi } from '../api/decks';
import { cardsApi } from '../api/cards';
import { studyApi } from '../api/study';
import type { CreateCardRequest, SubmitReviewRequest } from '../types';

// Decks
export const useDecks = (page = 1, pageSize = 20) => {
  return useQuery({
    queryKey: ['decks', page, pageSize],
    queryFn: () => decksApi.getDecks(page, pageSize).then(res => res.data.data || []),
  });
};

export const useDeck = (id: string) => {
  return useQuery({
    queryKey: ['deck', id],
    queryFn: () => decksApi.getDeck(id).then(res => res.data.data),
    enabled: !!id,
  });
};

export const useCreateDeck = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: decksApi.createDeck,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decks'] });
    },
  });
};

export const useUpdateDeck = (id: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: Parameters<typeof decksApi.updateDeck>[1]) => 
      decksApi.updateDeck(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deck', id] });
      queryClient.invalidateQueries({ queryKey: ['decks'] });
    },
  });
};

export const useDeleteDeck = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (deckId: string) => decksApi.deleteDeck(deckId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decks'] });
    },
  });
};

// Cards
export const useCards = (deckId: string) => {
  return useQuery({
    queryKey: ['cards', deckId],
    queryFn: () => cardsApi.getCards(deckId).then(res => res.data.data || []),
    enabled: !!deckId,
  });
};

export const useCreateCard = (deckId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateCardRequest) => cardsApi.createCard(deckId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards', deckId] });
      queryClient.invalidateQueries({ queryKey: ['deck', deckId] });
    },
  });
};

export const useDeleteCard = (deckId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (cardId: string) => cardsApi.deleteCard(deckId, cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards'] });
    }
  })
}

// Study
export const useStudySession = (deckId: string) => {
  return useQuery({
    queryKey: ['study', deckId, 'next-card'],
    queryFn: () => studyApi.getNextCard(deckId).then(res => res.data.data),
    enabled: !!deckId,
  });
};

export const useSubmitReview = (deckId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: SubmitReviewRequest) => 
      studyApi.submitReview(deckId, data), // deckId уже здесь!,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study', deckId, 'next-card'] });
      queryClient.invalidateQueries({ queryKey: ['study', deckId, 'due-cards'] });
    },
  });
};