import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Button,
  TextField,
  InputAdornment,
  IconButton,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import PeopleIcon from '@mui/icons-material/People';
import PublicIcon from '@mui/icons-material/Public';
import ShareIcon from '@mui/icons-material/Share';
import { useUserDecks, useSharedDecks, usePublicDecks, useShareDeck } from '../hooks/useApi';
import { type Deck, DeckPermission } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorAlert } from '../components/common/ErrorAlert';

interface DeckCardProps {
  deck: Deck;
  showOwner?: boolean;
}

const DeckCard: React.FC<DeckCardProps> = ({ deck, showOwner = false }) => {
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h6">{deck.title}</Typography>
          {deck.description && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {deck.description}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              {deck.cardCount} cards
            </Typography>
            {showOwner && deck.ownerId && (
              <Typography variant="caption" color="text.secondary">
                Owner: {deck.ownerId.substring(0, 8)}...
              </Typography>
            )}
          </Box>
        </Box>
        <Button
          size="small"
          variant="outlined"
          component="a"
          href={`/decks/${deck.id}`}
        >
          View
        </Button>
      </Box>
    </Paper>
  );
};

export const Shared: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedDeckId, setSelectedDeckId] = useState('');
  const [targetUserId, setTargetUserId] = useState('');
  const [permission, setPermission] = useState<DeckPermission>(DeckPermission.Read);
  const [shareError, setShareError] = useState('');

  // Запросы для разных вкладок
  const sharedDecksQuery = useSharedDecks();
  const userDecksQuery = useUserDecks();
  const publicDecksQuery = usePublicDecks();
  const shareDeckMutation = useShareDeck();

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setSearchTerm('');
  };

  const getFilteredDecks = (decks: Deck[]) => {
    return decks.filter(deck =>
      deck.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (deck.description && deck.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  };

  const handleShareDeck = async () => {
    if (!selectedDeckId) {
      setShareError('Please select a deck');
      return;
    }

    if (!targetUserId.trim()) {
      setShareError('Please enter a user ID');
      return;
    }

    try {
      await shareDeckMutation.mutateAsync({
        deckId: selectedDeckId,
        data: { targetUserId, permission }
      });
      
      // Сброс формы и закрытие диалога
      setShareDialogOpen(false);
      setSelectedDeckId('');
      setTargetUserId('');
      setPermission(DeckPermission.Read);
      setShareError('');
    } catch (err: any) {
      setShareError(err.response?.data?.detail || 'Failed to share deck');
    }
  };

  // Рендер содержимого вкладки
  const renderTabContent = () => {
    switch (tabValue) {
      case 0: // Shared with me
        if (sharedDecksQuery.isLoading) {
          return <LoadingSpinner message="Loading shared decks..." />;
        }
        
        if (sharedDecksQuery.error) {
          return <ErrorAlert 
            message="Failed to load shared decks" 
            onRetry={() => sharedDecksQuery.refetch()} 
          />;
        }
        
        const filteredSharedDecks = getFilteredDecks(sharedDecksQuery.data || []);
        
        if (filteredSharedDecks.length === 0) {
          return (
            <Alert severity="info">
              {searchTerm ? 'No shared decks match your search' : 'No decks have been shared with you yet.'}
            </Alert>
          );
        }
        
        return (
          <Box>
            {filteredSharedDecks.map(deck => (
              <DeckCard key={deck.id} deck={deck} showOwner />
            ))}
          </Box>
        );

      case 1: // Public decks
        if (publicDecksQuery.isLoading) {
          return <LoadingSpinner message="Loading public decks..." />;
        }
        
        if (publicDecksQuery.error) {
          return <ErrorAlert 
            message="Failed to load public decks" 
            onRetry={() => publicDecksQuery.refetch()} 
          />;
        }
        
        const filteredPublicDecks = getFilteredDecks(publicDecksQuery.data || []);
        
        if (filteredPublicDecks.length === 0) {
          return (
            <Alert severity="info">
              {searchTerm ? 'No public decks match your search' : 'No public decks available yet.'}
            </Alert>
          );
        }
        
        return (
          <Box>
            {filteredPublicDecks.map(deck => (
              <DeckCard key={deck.id} deck={deck} />
            ))}
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Shared Decks
        </Typography>
        <Button
          variant="contained"
          startIcon={<ShareIcon />}
          onClick={() => setShareDialogOpen(true)}
        >
          Share a Deck
        </Button>
      </Box>

      {/* Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder={`Search ${tabValue === 0 ? 'shared' : 'public'} decks...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchTerm && (
              <InputAdornment position="end">
                <IconButton onClick={() => setSearchTerm('')} edge="end" size="small">
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab 
            icon={<PeopleIcon />} 
            iconPosition="start" 
            label="Shared with me" 
            disabled={sharedDecksQuery.isLoading}
          />
          <Tab 
            icon={<PublicIcon />} 
            iconPosition="start" 
            label="Public Decks" 
            disabled={publicDecksQuery.isLoading}
          />
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {renderTabContent()}

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onClose={() => setShareDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Share a Deck</DialogTitle>
        <DialogContent>
          {shareError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {shareError}
            </Alert>
          )}

          <FormControl fullWidth margin="dense" disabled={userDecksQuery.isLoading}>
            <InputLabel>Select Deck</InputLabel>
            <Select
              value={selectedDeckId}
              onChange={(e) => setSelectedDeckId(e.target.value)}
              label="Select Deck"
            >
              <MenuItem value="">
                <em>Select a deck to share</em>
              </MenuItem>
              {userDecksQuery.data?.map(deck => (
                <MenuItem key={deck.id} value={deck.id}>
                  {deck.title} ({deck.cardCount} cards)
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="User ID"
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
            margin="dense"
            helperText="Enter the ID of the user you want to share with"
            disabled={shareDeckMutation.isPending}
          />

          <FormControl fullWidth margin="dense" disabled={shareDeckMutation.isPending}>
            <InputLabel>Permission</InputLabel>
            <Select
              value={permission}
              onChange={(e) => setPermission(e.target.value as DeckPermission)}
              label="Permission"
            >
              <MenuItem value={DeckPermission.Read}>Read only</MenuItem>
              <MenuItem value={DeckPermission.Edit}>Can edit</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        
        <DialogActions>
          <Button 
            onClick={() => setShareDialogOpen(false)} 
            disabled={shareDeckMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleShareDeck}
            disabled={!selectedDeckId || !targetUserId.trim() || shareDeckMutation.isPending}
            startIcon={shareDeckMutation.isPending && <CircularProgress size={20} />}
          >
            {shareDeckMutation.isPending ? 'Sharing...' : 'Share'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};