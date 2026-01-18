import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  CardActions,
  Button,
  Box,
  Chip,
  LinearProgress,
  IconButton,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';
import ShareIcon from '@mui/icons-material/Share';
import { Link } from 'react-router-dom';
import type { Deck } from '../../types';

interface DeckCardProps {
  deck: Deck;
  onEdit?: (deck: Deck) => void;
  onDelete?: (deck: Deck) => void;
  onShare?: (deck: Deck) => void;
}

export const DeckCard: React.FC<DeckCardProps> = ({
  deck,
  onEdit,
  onDelete,
  onShare,
}) => {
  const progress = deck.cardCount > 0 ? 50 : 0; // Здесь можно добавить реальный прогресс

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" component="h2" noWrap>
            {deck.title}
          </Typography>
          <Chip
            label={deck.isPublic ? 'Public' : 'Private'}
            size="small"
            color={deck.isPublic ? 'success' : 'default'}
          />
        </Box>
        
        {deck.description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mb: 2,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {deck.description}
          </Typography>
        )}
        
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
            {deck.cardCount} cards
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Created: {new Date(deck.createdAt).toLocaleDateString()}
          </Typography>
        </Box>
        
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Study Progress
          </Typography>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{ mt: 1 }}
          />
        </Box>
      </CardContent>
      
      <CardActions>
        <Button
          size="small"
          component={Link}
          to={`/decks/${deck.id}/study`}
          startIcon={<SchoolIcon />}
        >
          Study
        </Button>
        <Button
          size="small"
          component={Link}
          to={`/decks/${deck.id}`}
        >
          View
        </Button>
        {onEdit && (
          <IconButton
            size="small"
            onClick={() => onEdit(deck)}
            title="Edit"
          >
            <EditIcon />
          </IconButton>
        )}
        {onShare && (
          <IconButton
            size="small"
            onClick={() => onShare(deck)}
            title="Share"
          >
            <ShareIcon />
          </IconButton>
        )}
        {onDelete && (
          <IconButton
            size="small"
            onClick={() => onDelete(deck)}
            title="Delete"
            color="error"
          >
            <DeleteIcon />
          </IconButton>
        )}
      </CardActions>
    </Card>
  );
};