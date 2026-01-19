import React from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import type { CreateCardRequest, UpdateCardRequest, Card } from '../../types';
import { CardDifficulty } from '../../types';
import { useCreateCard, useUpdateCard } from '../../hooks/useApi';
 
interface CardFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateCardRequest | UpdateCardRequest) => Promise<void>;
  card?: Card;
  loading?: boolean;
  deckId?: string;
}

export const CardForm: React.FC<CardFormProps> = ({
  open,
  onClose,
  onSubmit,
  card,
  loading = false,
  deckId
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateCardRequest>({
    defaultValues: card
      ? {
          frontText: card.frontText,
          backText: card.backText,
          example: card.example,
          mediaUrl: card.mediaUrl,
        }
      : {
          frontText: '',
          backText: '',
          example: '',
          mediaUrl: '',
        },
  });

 React.useEffect(() => {
    if (open) {
      if (card) {
        reset({
          frontText: card.frontText,
          backText: card.backText,
          example: card.example,
          mediaUrl: card.mediaUrl,
        });
      } else {
        reset({
          frontText: '',
          backText: '',
          example: '',
          mediaUrl: '',
        });
      }
    }
  }, [open, card, reset]);

  const createCard = useCreateCard(deckId!);
  const updateCard = useUpdateCard(deckId!, card);

  const handleFormSubmit = async (data: CreateCardRequest) => {
    if (card) {
      await updateCard.mutateAsync(data!);
    } else {
      // Создание новой карточки
      await createCard.mutateAsync(data);
    }
    
    await onSubmit(data);
    if (!card) {
      reset();
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{card ? 'Edit Card' : 'Create New Card'}</DialogTitle>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Front Text *"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={2}
            {...register('frontText', {
              required: 'Front text is required',
              maxLength: {
                value: 1000,
                message: 'Front text cannot exceed 1000 characters',
              },
            })}
            error={!!errors.frontText}
            helperText={errors.frontText?.message}
            disabled={loading}
          />
          
          <TextField
            margin="dense"
            label="Back Text *"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={2}
            {...register('backText', {
              required: 'Back text is required',
              maxLength: {
                value: 1000,
                message: 'Back text cannot exceed 1000 characters',
              },
            })}
            error={!!errors.backText}
            helperText={errors.backText?.message}
            disabled={loading}
          />
          
          <TextField
            margin="dense"
            label="Example"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={2}
            {...register('example', {
              maxLength: {
                value: 2000,
                message: 'Example cannot exceed 2000 characters',
              },
            })}
            error={!!errors.example}
            helperText={errors.example?.message}
            disabled={loading}
          />
          
          <TextField
            margin="dense"
            label="Media URL"
            type="url"
            fullWidth
            variant="outlined"
            {...register('mediaUrl', {
              pattern: {
                value: /^https?:\/\/.+$/,
                message: 'Please enter a valid URL',
              },
            })}
            error={!!errors.mediaUrl}
            helperText={errors.mediaUrl?.message}
            disabled={loading}
            placeholder="https://example.com/image.jpg"
          />
          
          {card && (
            <FormControl fullWidth margin="dense">
              <InputLabel>Difficulty</InputLabel>
              <Select
                label="Difficulty"
                defaultValue={card.difficulty}
                {...register('difficulty' as any)}
                disabled={loading}
              >
                <MenuItem value={CardDifficulty.Easy}>Easy</MenuItem>
                <MenuItem value={CardDifficulty.Normal}>Normal</MenuItem>
                <MenuItem value={CardDifficulty.Hard}>Hard</MenuItem>
              </Select>
            </FormControl>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : card ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};