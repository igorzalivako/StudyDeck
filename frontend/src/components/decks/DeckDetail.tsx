import React from 'react';
import {
  Box,
  Typography,
  Chip,
  Paper,
  Button,
  IconButton,
  Divider,
  Grid,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';
import ShareIcon from '@mui/icons-material/Share';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link, useNavigate } from 'react-router-dom';
import type { Deck } from '../../types';

interface DeckDetailProps {
  deck: Deck;
  onEdit: () => void;
  onDelete: () => void;
  onShare: () => void;
}

export const DeckDetail: React.FC<DeckDetailProps> = ({
  deck,
  onEdit,
  onDelete,
  onShare,
}) => {
  const navigate = useNavigate();

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate(-1)} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h4">Deck Details</Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {deck.title}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <Chip
                label={deck.isPublic ? 'Public' : 'Private'}
                color={deck.isPublic ? 'success' : 'default'}
              />
              <Chip
                label={`${deck.cardCount} cards`}
                variant="outlined"
              />
              <Chip
                label={`Created: ${new Date(deck.createdAt).toLocaleDateString()}`}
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
              to={`/decks/${deck.id}/study`}
            >
              Study
            </Button>
            <IconButton onClick={onShare} title="Share">
              <ShareIcon />
            </IconButton>
            <IconButton onClick={onEdit} title="Edit">
              <EditIcon />
            </IconButton>
            <IconButton onClick={onDelete} title="Delete" color="error">
              <DeleteIcon />
            </IconButton>
          </Box>
        </Box>

        {deck.description && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Description
            </Typography>
            <Typography variant="body1">
              {deck.description}
            </Typography>
          </>
        )}
      </Paper>

      <Grid container spacing={3}>
        <Grid size = {{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="contained"
                component={Link}
                to={`/decks/${deck.id}/cards/new`}
                fullWidth
              >
                Add New Card
              </Button>
              <Button
                variant="outlined"
                component={Link}
                to={`/decks/${deck.id}/cards`}
                fullWidth
              >
                View All Cards
              </Button>
              <Button
                variant="outlined"
                onClick={onEdit}
                fullWidth
              >
                Edit Deck Info
              </Button>
            </Box>
          </Paper>
        </Grid>

        <Grid size = {{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Statistics
            </Typography>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Total cards: {deck.cardCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Created: {new Date(deck.createdAt).toLocaleDateString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Status: {deck.isPublic ? 'Public' : 'Private'}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};