import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Alert,
  Divider,
} from '@mui/material';
import { sharesApi } from '../../api/shares';
import { DeckPermission } from '../../types';

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  deckId: string;
}

export const ShareDialog: React.FC<ShareDialogProps> = ({
  open,
  onClose,
  deckId,
}) => {
  const [targetUserId, setTargetUserId] = useState('');
  const [permission, setPermission] = useState<DeckPermission>(DeckPermission.Read);
  const [makePublic, setMakePublic] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    if (open) {
      checkDeckAccess();
    }
  }, [open, deckId]);

  const checkDeckAccess = async () => {
    try {
      const response = await sharesApi.checkAccess(deckId);
      if (response.data.data) {
        setIsPublic(false); // Здесь нужно получить реальный статус из API
      }
    } catch (err) {
      console.error('Failed to check deck access:', err);
    }
  };

  const handleShareWithUser = async () => {
    if (!targetUserId.trim()) {
      setError('Please enter a user ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await sharesApi.shareDeck(deckId, {
        targetUserId,
        permission,
      });
      onClose();
      resetForm();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to share deck');
    } finally {
      setLoading(false);
    }
  };

  const handleMakePublic = async () => {
    setLoading(true);
    setError('');

    try {
      if (makePublic) {
        await sharesApi.makePrivate(deckId);
      } else {
        await sharesApi.makePublic(deckId);
        
      }
      setIsPublic(makePublic);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update deck visibility');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setTargetUserId('');
    setPermission(DeckPermission.Read);
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Share Deck</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Share with specific user
          </Typography>
          
          <TextField
            fullWidth
            label="User ID"
            value={targetUserId}
            onChange={(e) => setTargetUserId(e.target.value)}
            margin="dense"
            disabled={loading}
            helperText="Enter the ID of the user you want to share with"
          />
          
          <FormControl fullWidth margin="dense">
            <InputLabel>Permission</InputLabel>
            <Select
              value={permission}
              onChange={(e) => setPermission(e.target.value as DeckPermission)}
              label="Permission"
              disabled={loading}
            >
              <MenuItem value={DeckPermission.Read}>Read only</MenuItem>
              <MenuItem value={DeckPermission.Edit}>Can edit</MenuItem>
            </Select>
          </FormControl>
          
          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              onClick={handleShareWithUser}
              disabled={loading || !targetUserId.trim()}
            >
              Share with User
            </Button>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Public Access
          </Typography>
          
          <FormControlLabel
            control={
              <Switch
                checked={makePublic}
                onChange={(e) => {
                  setMakePublic(e.target.checked);
                  handleMakePublic();
                }}
                disabled={loading}
              />
            }
            label={makePublic ? 'Make deck public' : 'Make deck private'}
          />
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {makePublic
              ? 'Anyone with the link can view this deck'
              : 'Only you and users you share with can access this deck'}
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Current Access
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isPublic ? 'Public - Anyone can view' : 'Private - Only shared users can view'}
          </Typography>
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};