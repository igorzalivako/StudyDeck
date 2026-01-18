import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  Chip,
  Collapse,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import type { Card as CardType } from '../../types';
import { CardDifficulty } from '../../types';

interface CardItemProps {
  card: CardType;
  onEdit: () => void;
  onDelete: () => void;
  expanded?: boolean;
  onExpand?: () => void;
}

export const CardItem: React.FC<CardItemProps> = ({
  card,
  onEdit,
  onDelete,
  expanded = false,
  onExpand,
}) => {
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
    <Card sx={{ mb: 2 }}>
      <CardContent sx={{ '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" component="div" gutterBottom>
              {card.frontText}
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
              <Chip
                label={getDifficultyLabel(card.difficulty)}
                color={getDifficultyColor(card.difficulty)}
                size="small"
              />
              <Typography variant="caption" color="text.secondary">
                Created: {new Date(card.createdAt).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <IconButton size="small" onClick={onEdit} title="Edit card">
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={onDelete} title="Delete card" color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
            {onExpand && (
              <IconButton size="small" onClick={onExpand} title={expanded ? 'Collapse' : 'Expand'}>
                {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            )}
          </Box>
        </Box>
        
        <Collapse in={expanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Answer:
            </Typography>
            <Typography variant="body1" paragraph>
              {card.backText}
            </Typography>
            
            {card.example && (
              <>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Example:
                </Typography>
                <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
                  {card.example}
                </Typography>
              </>
            )}
            
            {card.mediaUrl && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Media:
                </Typography>
                <Box
                  component="img"
                  src={card.mediaUrl}
                  alt="Card media"
                  sx={{
                    maxWidth: '100%',
                    maxHeight: 200,
                    borderRadius: 1,
                  }}
                />
              </Box>
            )}
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};