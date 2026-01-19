// src/components/shares/SharedDecksList.tsx
import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  Alert,
  CircularProgress,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import { Link } from 'react-router-dom';
import type { Deck } from '../../types';

interface SharedDecksListProps {
  decks: Deck[];
  loading?: boolean;
  error?: string;
}

export const SharedList: React.FC<SharedDecksListProps> = ({
  decks,
  loading = false,
  error,
}) => {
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

  if (decks.length === 0) {
    return (
      <Alert severity="info">
        No decks have been shared with you yet.
      </Alert>
    );
  }

  return (
    <Box>
      {decks.map((deck) => (
        <Card
          key={deck.id}
          sx={{
            mb: 2,
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'translateY(-2px)',
            },
          }}
        >
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Typography variant="h6" component="h2">
                {deck.title}
              </Typography>
              <Chip
                icon={<PersonIcon />}
                label="Shared with you"
                size="small"
                color="primary"
                variant="outlined"
              />
            </Box>
            
            {deck.description && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                {deck.description}
              </Typography>
            )}
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                {deck.cardCount} cards
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Owner: {deck.ownerId?.substring(0, 8)}...
              </Typography>
            </Box>
            
            <Box sx={{ mt: 2 }}>
              <LinearProgress
                variant="determinate"
                value={deck.cardCount > 0 ? 50 : 0}
              />
            </Box>
          </CardContent>
          
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 2, pt: 0 }}>
            <Button
              size="small"
              component={Link}
              to={`/decks/${deck.id}/study`}
              startIcon={<SchoolIcon />}
              sx={{ mr: 1 }}
            >
              Study
            </Button>
            <Button
              size="small"
              component={Link}
              to={`/decks/${deck.id}`}
              variant="outlined"
            >
              View Details
            </Button>
          </Box>
        </Card>
      ))}
    </Box>
  );
};