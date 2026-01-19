import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Chip,
  Tabs,
  Tab,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useParams, Link, useNavigate } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';
import ShareIcon from '@mui/icons-material/Share';
import { useDeck, useCards, useDeleteDeck, useUpdateDeck } from '../hooks/useApi';
import { CardList } from '../components/cards/CardList';
import { CardForm } from '../components/cards/CardForm';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { DeckForm } from '../components/decks/DeckForm';
import { ShareDialog } from '../components/shares/ShareDialog';
import type { Card, UpdateDeckRequest } from '../types';

export const DeckDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [cardFormOpen, setCardFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [deckFormOpen, setDeckFormOpen] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const { data: deck, isLoading: deckLoading } = useDeck(id!);
  const { data: cards = [], isLoading: cardsLoading } = useCards(id!);
  const deleteDeck = useDeleteDeck();
  const updateDeck = useUpdateDeck(deck?.id || '');

  const handleDeleteDeck = async () => {
    if (id) {
      await deleteDeck.mutateAsync(id);
      navigate('/decks');
    }
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleEditCard = (card: Card) => {
    setEditingCard(card);
    setCardFormOpen(true);
  };

  const handleCloseCardForm = () => {
    setCardFormOpen(false);
    setEditingCard(null);
  };

    const handleSubmit = async (data: UpdateDeckRequest) => {
      await updateDeck.mutateAsync(data as UpdateDeckRequest);

      setDeckFormOpen(false);
    };

  if (deckLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!deck) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        Deck not found
      </Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {deck.title}
            </Typography>
            {deck.description && (
              <Typography variant="body1" color="text.secondary" paragraph>
                {deck.description}
              </Typography>
            )}
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Chip
                label={deck.isPublic ? 'Public' : 'Private'}
                color={deck.isPublic ? 'success' : 'default'}
                size="small"
              />
              <Chip
                label={`${deck.cardCount} cards`}
                variant="outlined"
                size="small"
              />
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              variant="contained"
              startIcon={<SchoolIcon />}
              component={Link}
              to={`/decks/${id}/study`}
            >
              Study
            </Button>
            <IconButton
              onClick={() => setShareDialogOpen(true)}
              title="Share"
            >
              <ShareIcon />
            </IconButton>
            <IconButton
              onClick={() => setDeckFormOpen(true)}
              title="Edit"
            >
              <EditIcon />
            </IconButton>
            <IconButton
              onClick={() => setDeleteConfirmOpen(true)}
              title="Delete"
              color="error"
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        </Box>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Cards" />
          <Tab label="Statistics" />
          <Tab label="Settings" />
        </Tabs>
      </Paper>

      {/* Content */}
      {tabValue === 0 && (
        <CardList
          cards={cards}
          deckId={id!}
          loading={cardsLoading}
          onCreate={() => setCardFormOpen(true)}
          onEdit={handleEditCard}
        />
      )}

      {tabValue === 1 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Statistics
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Statistics will be available soon.
          </Typography>
        </Paper>
      )}

      {tabValue === 2 && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Deck Settings
          </Typography>
          <Button
            variant="outlined"
            onClick={() => setDeckFormOpen(true)}
            sx={{ mr: 2 }}
          >
            Edit Deck
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => setDeleteConfirmOpen(true)}
          >
            Delete Deck
          </Button>
        </Paper>
      )}

      {/* Dialogs */}
      <CardForm
        key={editingCard?.id || 'create'}
        open={cardFormOpen}
        onClose={handleCloseCardForm}
        onSubmit={() => { return Promise.resolve() }}
        deckId={id}
        card={editingCard || undefined}
      />

      <DeckForm
        open={deckFormOpen}
        onClose={() => setDeckFormOpen(false)}
        onSubmit={ handleSubmit }
        deck={deck}
      />

      <ShareDialog
        open={shareDialogOpen}
        onClose={() => setShareDialogOpen(false)}
        deckId={id!}
      />

      <ConfirmDialog
        open={deleteConfirmOpen}
        title="Delete Deck"
        message="Are you sure you want to delete this deck? All cards will be permanently deleted."
        onConfirm={handleDeleteDeck}
        onCancel={() => setDeleteConfirmOpen(false)}
        loading={deleteDeck.isPending}
      />
    </Box>
  );
};