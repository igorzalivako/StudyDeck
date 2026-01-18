import React, { useState } from 'react';
import { Box, CircularProgress, Alert } from '@mui/material';
import { DeckList } from '../components/decks/DeckList';
import { DeckForm } from '../components/decks/DeckForm';
import { useDecks, useCreateDeck, useUpdateDeck } from '../hooks/useApi';
import type { Deck, CreateDeckRequest, UpdateDeckRequest } from '../types';

export const Decks: React.FC = () => {
  const [formOpen, setFormOpen] = useState(false);
  const [editingDeck, setEditingDeck] = useState<Deck | undefined>();

  const { data: decks = [], isLoading, error } = useDecks();
  const createDeck = useCreateDeck();
  const updateDeck = useUpdateDeck(editingDeck?.id || '');

  const handleCreate = () => {
    setEditingDeck(undefined);
    setFormOpen(true);
  };

  const handleEdit = (deck: Deck) => {
    setEditingDeck(deck);
    setFormOpen(true);
  };

  const handleSubmit = async (data: CreateDeckRequest | UpdateDeckRequest) => {
    if (editingDeck) {
      await updateDeck.mutateAsync(data as UpdateDeckRequest);
    } else {
      await createDeck.mutateAsync(data);
    }
    setFormOpen(false);
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        Failed to load decks. Please try again.
      </Alert>
    );
  }

  return (
    <>
      <DeckList
        decks={decks}
        onEdit={handleEdit}
        onCreate={handleCreate}
      />
      
      <DeckForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        deck={editingDeck}
        loading={createDeck.isPending || updateDeck.isPending}
      />
    </>
  );
};