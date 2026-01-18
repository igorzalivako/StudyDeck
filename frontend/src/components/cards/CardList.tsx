import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Alert,
  CircularProgress,
  TextField,
  InputAdornment,
  IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import AddIcon from '@mui/icons-material/Add';
import { CardItem } from './CardItem';
import { ConfirmDialog } from '../common/ConfirmDialog';
import type { Card as CardType } from '../../types';
import { useDeleteCard } from '../../hooks/useApi';

interface CardListProps {
  cards: CardType[];
  deckId: string;
  loading?: boolean;
  error?: string;
  onCreate: () => void;
  onEdit?: (card: CardType) => void;
}

export const CardList: React.FC<CardListProps> = ({
  cards,
  deckId,
  loading = false,
  error,
  onCreate,
  onEdit,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [deleteCardId, setDeleteCardId] = useState<string | null>(null);
  const deleteCard = useDeleteCard(deckId);

  const filteredCards = cards.filter(card =>
    card.frontText.toLowerCase().includes(searchTerm.toLowerCase()) ||
    card.backText.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (card.example && card.example.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDelete = async () => {
    if (deleteCardId && deckId) {
      await deleteCard.mutateAsync(deleteCardId);
      setDeleteCardId(null);
      setExpandedCardId(null);
    }
  };

  const handleExpand = (cardId: string) => {
    setExpandedCardId(expandedCardId === cardId ? null : cardId);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h5">
          Cards ({cards.length})
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onCreate}
        >
          Add Card
        </Button>
      </Box>

      {cards.length > 0 && (
        <TextField
          fullWidth
          placeholder="Search cards..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchTerm && (
              <InputAdornment position="end">
                <IconButton onClick={() => setSearchTerm('')} edge="end">
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      )}

      {filteredCards.length === 0 ? (
        <Alert severity="info">
          {cards.length === 0
            ? 'No cards in this deck yet. Add your first card to start learning!'
            : 'No cards match your search.'}
        </Alert>
      ) : (
        <Box>
          {filteredCards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              expanded={expandedCardId === card.id}
              onExpand={() => handleExpand(card.id)}
              onEdit={() => onEdit?.(card)}
              onDelete={() => setDeleteCardId(card.id)}
            />
          ))}
        </Box>
      )}

      <ConfirmDialog
        open={!!deleteCardId}
        title="Delete Card"
        message="Are you sure you want to delete this card? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteCardId(null)}
        loading={deleteCard.isPending}
      />
    </Box>
  );
};