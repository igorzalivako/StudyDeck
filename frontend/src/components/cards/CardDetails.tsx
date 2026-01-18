import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Button,
  IconButton,
  Grid,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import type {Card as CardType} from "../../types";
import { CardDifficulty } from '../../types';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface CardDetailsProps {
  card: CardType;
  onEdit: () => void;
  onDelete: () => void;
}

export const CardDetails: React.FC<CardDetailsProps> = ({
  card,
  onEdit,
  onDelete,
}) => {
  const navigate = useNavigate();
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const getDifficultyColor = (difficulty: CardDifficulty) => {
    switch (difficulty) {
      case CardDifficulty.Easy: return 'success';
      case CardDifficulty.Normal: return 'warning';
      case CardDifficulty.Hard: return 'error';
      default: return 'default';
    }
  };

  const getDifficultyLabel = (difficulty: CardDifficulty) => {
    switch (difficulty) {
      case CardDifficulty.Easy: return 'Easy';
      case CardDifficulty.Normal: return 'Normal';
      case CardDifficulty.Hard: return 'Hard';
      default: return 'Unknown';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">Card Details</Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Box>
            <Chip
              label={getDifficultyLabel(card.difficulty)}
              color={getDifficultyColor(card.difficulty)}
              sx={{ mr: 1 }}
            />
            <Typography variant="caption" color="text.secondary">
              Created: {new Date(card.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
          
          <Box>
            <IconButton onClick={onEdit} title="Edit card" sx={{ mr: 1 }}>
              <EditIcon />
            </IconButton>
            <IconButton 
              onClick={() => setDeleteConfirmOpen(true)} 
              title="Delete card" 
              color="error"
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size = {{ xs: 12 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Question
            </Typography>
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="body1">{card.frontText}</Typography>
            </Paper>
          </Grid>

          <Grid size = {{ xs: 12 }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Answer
            </Typography>
            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
              <Typography variant="body1">{card.backText}</Typography>
            </Paper>
          </Grid>

          {card.example && (
            <Grid size = {{ xs: 12 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Example
              </Typography>
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
                  {card.example}
                </Typography>
              </Paper>
            </Grid>
          )}

          {card.mediaUrl && (
            <Grid size = {{ xs: 12 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                Media
              </Typography>
              <Box
                component="img"
                src={card.mediaUrl}
                alt="Card media"
                sx={{
                  maxWidth: '100%',
                  maxHeight: 300,
                  borderRadius: 1,
                  display: 'block',
                  mx: 'auto',
                }}
              />
            </Grid>
          )}
        </Grid>

        <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
          <Button
            variant="contained"
            onClick={() => navigate(`/decks/${card.deckId}/study`)}
            sx={{ mr: 2 }}
          >
            Study This Card
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate(`/decks/${card.deckId}`)}
          >
            Back to Deck
          </Button>
        </Box>
      </Paper>

      <ConfirmDialog
        open={deleteConfirmOpen}
        title="Delete Card"
        message="Are you sure you want to delete this card? This action cannot be undone."
        onConfirm={() => {
          onDelete();
          setDeleteConfirmOpen(false);
        }}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </Box>
  );
};