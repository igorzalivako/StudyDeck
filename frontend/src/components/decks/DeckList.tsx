import React from 'react';
import {
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Button,
  Box,
  Chip,
  LinearProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SchoolIcon from '@mui/icons-material/School';
import { Link } from 'react-router-dom';
import type { Deck } from '../../types';
import { useDeleteDeck } from '../../hooks/useApi';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface DeckListProps {
  decks: Deck[];
  onEdit: (deck: Deck) => void;
  onCreate: () => void;
  autoCreate?: boolean;
}

export const DeckList: React.FC<DeckListProps> = ({ decks, onEdit, onCreate, autoCreate = false }) => {
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const deleteMutation = useDeleteDeck();

  React.useEffect(() => {
    if (autoCreate) {
      onCreate();
    }
  }, [autoCreate, onCreate]);

  const handleDelete = async () => {
    if (deleteId) {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">My Decks</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onCreate}
        >
          New Deck
        </Button>
      </Box>

      {decks.length === 0 ? (
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            You don't have any decks yet. Create your first deck to start learning!
          </Typography>
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={onCreate}
            sx={{ mt: 2 }}
          >
            Create First Deck
          </Button>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {decks.map((deck) => (
            <Grid size = {{ xs: 12, sm: 6, md: 4 }} key={deck.id}>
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
                      value={deck.cardCount > 0 ? 50 : 0} // Здесь можно добавить реальный прогресс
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
                  <IconButton
                    size="small"
                    onClick={() => onEdit(deck)}
                    title="Edit"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => setDeleteId(deck.id)}
                    title="Delete"
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Deck"
        message="Are you sure you want to delete this deck? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};