// src/components/decks/DeckForm.tsx
import React from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  FormControlLabel,
  Switch,
  Box,
} from '@mui/material';
import type { CreateDeckRequest, UpdateDeckRequest, Deck } from '../../types';

interface DeckFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateDeckRequest | UpdateDeckRequest) => Promise<void>;
  deck?: Deck;
  loading?: boolean;
}

export const DeckForm: React.FC<DeckFormProps> = ({
  open,
  onClose,
  onSubmit,
  deck,
  loading = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateDeckRequest>({
    defaultValues: deck
      ? { title: deck.title, description: deck.description, isPublic: deck.isPublic }
      : { title: '', description: '', isPublic: false },
  });

  React.useEffect(() => {
    if (deck) {
      reset({
        title: deck.title,
        description: deck.description,
        isPublic: deck.isPublic,
      });
    } else {
      reset({ title: '', description: '', isPublic: false });
    }
  }, [deck, reset]);

  const handleFormSubmit = async (data: CreateDeckRequest) => {
    await onSubmit(data);
    if (!deck) {
      reset();
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{deck ? 'Edit Deck' : 'Create New Deck'}</DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            type="text"
            fullWidth
            variant="outlined"
            {...register('title', {
              required: 'Title is required',
              maxLength: {
                value: 100,
                message: 'Title cannot exceed 100 characters',
              },
            })}
            error={!!errors.title}
            helperText={errors.title?.message}
            disabled={loading}
          />
          
          <TextField
            margin="dense"
            label="Description"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={3}
            {...register('description', {
              maxLength: {
                value: 500,
                message: 'Description cannot exceed 500 characters',
              },
            })}
            error={!!errors.description}
            helperText={errors.description?.message}
            disabled={loading}
          />
          
          <Box sx={{ mt: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  {...register('isPublic')}
                  defaultChecked={deck?.isPublic || false}
                />
              }
              label="Make deck public"
            />
          </Box>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : deck ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};