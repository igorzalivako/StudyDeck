import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  LinearProgress,
  Chip,
  Alert,
  Paper,
} from '@mui/material';
import FlipIcon from '@mui/icons-material/Flip';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { Flashcard } from './Flashcard';
import { ReviewButtons } from './ReviewButtons';
import { useStudySession, useSubmitReview } from '../../hooks/useApi';
import { CardDifficulty } from '../../types';
import { useNavigate, useParams } from 'react-router-dom';

export const StudySession: React.FC = () => {
  const { deckId } = useParams<{ deckId: string }>();
  const navigate = useNavigate();
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    studied: 0,
    correct: 0,
    incorrect: 0,
  });

  const { data: currentCard, isLoading, refetch } = useStudySession(deckId!);
  const submitReview = useSubmitReview(deckId!);

  useEffect(() => {
    if (!deckId) {
      navigate('/decks');
    }
  }, [deckId, navigate]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleReview = async (quality: number) => {
    if (!currentCard) return;

    try {
      await submitReview.mutateAsync({
        deckId: deckId!,
        cardId: currentCard.id, 
        quality
      });

      setSessionStats((prev) => ({
        studied: prev.studied + 1,
        correct: prev.correct + (quality >= 3 ? 1 : 0),
        incorrect: prev.incorrect + (quality < 3 ? 1 : 0),
      }));

      setIsFlipped(false);
      refetch();
    } catch (error) {
      console.error('Failed to submit review:', error);
    }
  };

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

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <LinearProgress sx={{ width: '100%' }} />
      </Box>
    );
  }

  if (!currentCard) {
    return (
      <Box sx={{ textAlign: 'center', mt: 4 }}>
        <Alert severity="success" sx={{ mb: 3 }}>
          Congratulations! You've reviewed all cards for now.
        </Alert>
        <Button
          variant="contained"
          onClick={() => navigate(`/decks/${deckId}`)}
        >
          Back to Deck
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4 }}>
      {/* Session Stats */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Study Session</Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Chip
              label={`Studied: ${sessionStats.studied}`}
              variant="outlined"
            />
            <Chip
              label={`Correct: ${sessionStats.correct}`}
              color="success"
              variant="outlined"
            />
            <Chip
              label={`Incorrect: ${sessionStats.incorrect}`}
              color="error"
              variant="outlined"
            />
          </Box>
        </Box>
        <LinearProgress
          variant="determinate"
          value={(sessionStats.studied / (sessionStats.studied + 1)) * 100}
          sx={{ mt: 2 }}
        />
      </Paper>

      {/* Flashcard */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Card {sessionStats.studied + 1}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip
                label={getDifficultyLabel(currentCard.difficulty)}
                color={getDifficultyColor(currentCard.difficulty)}
                size="small"
              />
              <IconButton onClick={handleFlip} title="Flip card">
                <FlipIcon />
              </IconButton>
            </Box>
          </Box>

          <Flashcard
            frontText={currentCard.frontText}
            backText={currentCard.backText}
            example={currentCard.example}
            isFlipped={isFlipped}
          />
        </CardContent>
      </Card>

      {/* Review Buttons */}
      {isFlipped && (
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            How well did you know this?
          </Typography>
          <ReviewButtons onReview={handleReview} disabled={submitReview.isPending} />
        </Box>
      )}

      {/* Navigation */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          startIcon={<RestartAltIcon />}
          onClick={() => navigate(`/decks/${deckId}`)}
        >
          End Session
        </Button>
        
        {!isFlipped && (
          <Button variant="contained" onClick={handleFlip}>
            Show Answer
          </Button>
        )}
      </Box>
    </Box>
  );
};