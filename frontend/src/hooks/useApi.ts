import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { decksApi } from '../api/decks';
import { cardsApi } from '../api/cards';
import { studyApi } from '../api/study';
import type { Card, CreateCardRequest, DeckPermission, SubmitReviewRequest, UpdateCardRequest } from '../types';
import { sharesApi } from '../api/shares';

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

// Хук для обновления карточки
export const useUpdateCard = (deckId: string, card?: Card) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateCardRequest) => 
      cardsApi.updateCard(deckId, card!.id, data).then(res => res.data.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards', deckId] });
      queryClient.invalidateQueries({ queryKey: ['card', deckId, card!.id] });
    },
  });
};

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

export const useSharedDecks = () => {
  return useQuery({
    queryKey: ['shared-decks'],
    queryFn: () => sharesApi.getSharedWithMe().then(res => res.data.data || []),
  });
};

export const useRemoveShare = (deckId: string, targetUserId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => sharesApi.removeShare(deckId, targetUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shared-decks'] });
    },
  });
};

export const useUpdateSharePermission = (deckId: string, targetUserId: string) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (permission: number) => 
      sharesApi.updatePermission(deckId, targetUserId, { newPermission: permission }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shared-decks'] });
    },
  });
};

export const useUserDecks = () => {
  return useQuery({
    queryKey: ['user-decks'],
    queryFn: () => decksApi.getDecks().then(res => res.data.data || []),
  });
};

export const usePublicDecks = (page = 1, pageSize = 20) => {
  return useQuery({
    queryKey: ['public-decks', page, pageSize],
    queryFn: () => decksApi.getPublicDecks(page, pageSize).then(res => res.data.data || []),
  });
};

export const useShareDeck = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ deckId, data }: { deckId: string; data: { targetUserId: string; permission: DeckPermission } }) =>
      sharesApi.shareDeck(deckId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shared-decks'] });
    },
  });
};

export const useDeckStats = (deckId: string) => {
  return useQuery({
    queryKey: ['deck-stats', deckId],
    queryFn: async () => {
      const [deckResponse, dueCardsResponse] = await Promise.all([
        decksApi.getDeck(deckId),
        studyApi.getDueCards(deckId),
      ]);
      
      const deck = deckResponse.data.data;
      const dueCards = dueCardsResponse.data.data || [];
      
      return {
        deck,
        dueCardsCount: dueCards.length,
        dueCards,
      };
    },
    enabled: !!deckId,
  });
};

// Хук для получения общей статистики
export const useDashboardStats = () => {
  const { data: decks = [] } = useDecks();
  
  return useQuery({
    queryKey: ['dashboard-stats', decks.length],
    queryFn: async () => {
      const deckStatsPromises = decks.map(async (deck) => {
        try {
          const response = await studyApi.getDueCards(deck.id);
          const dueCards = response.data.data || [];
          return {
            deckId: deck.id,
            dueCardsCount: dueCards.length,
            cardCount: deck.cardCount,
          };
        } catch (error) {
          console.error(`Failed to load due cards for deck ${deck.id}:`, error);
          return {
            deckId: deck.id,
            dueCardsCount: 0,
            cardCount: deck.cardCount,
          };
        }
      });

      const deckStats = await Promise.all(deckStatsPromises);
      
      const totalDueCards = deckStats.reduce((sum, stat) => sum + stat.dueCardsCount, 0);
      const totalCards = deckStats.reduce((sum, stat) => sum + stat.cardCount, 0);
      const decksWithDueCards = deckStats.filter(stat => stat.dueCardsCount > 0).length;
      
      // Рассчитываем время изучения: 30 секунд на новую карточку, 15 на повторение
      const estimatedMinutes = Math.ceil((totalDueCards * 30) / 60);
      
      return {
        totalDecks: decks.length,
        totalCards,
        totalDueCards,
        decksWithDueCards,
        estimatedStudyMinutes: estimatedMinutes,
        deckStats,
      };
    },
    enabled: decks.length > 0,
  });
};