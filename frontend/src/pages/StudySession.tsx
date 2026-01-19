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
  CircularProgress,
} from '@mui/material';
import FlipIcon from '@mui/icons-material/Flip';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Flashcard } from '../components/study/Flashcard';
import { ReviewButtons } from '../components/study/ReviewButtons';
import { useStudySession, useSubmitReview, useDeck } from '../hooks/useApi';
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

  const { data: deck, isLoading: deckLoading } = useDeck(deckId!);
  const { data: currentCard, isLoading: cardLoading, refetch } = useStudySession(deckId!);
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
        cardId: currentCard.id,
        quality,
        deckId: deckId!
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

  const getDifficultyColor = (difficulty: number) => {
    switch (difficulty) {
      case 0: return 'success';
      case 1: return 'warning';
      case 2: return 'error';
      default: return 'default';
    }
  };

  const getDifficultyLabel = (difficulty: number) => {
    switch (difficulty) {
      case 0: return 'Easy';
      case 1: return 'Normal';
      case 2: return 'Hard';
      default: return 'Unknown';
    }
  };

  if (deckLoading || cardLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!deck) {
    return (
      <Alert severity="error" sx={{ mt: 4 }}>
        Deck not found
      </Alert>
    );
  }

  if (!currentCard) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Alert severity="success" sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Congratulations! 🎉
            </Typography>
            You've reviewed all cards for now. Come back later for more practice.
          </Alert>
          
          <Box sx={{ mt: 3 }}>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              Session Statistics:
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 3 }}>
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
          
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="contained"
              onClick={() => navigate(`/decks/${deckId}`)}
            >
              Back to Deck
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/study')}
            >
              Study Other Decks
            </Button>
          </Box>
        </Paper>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', mt: 4 }}>
      {/* Header with back button */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate(`/decks/${deckId}`)} sx={{ mr: 2 }}>
          <ArrowBackIcon />
        </IconButton>
        <Box>
          <Typography variant="h4">{deck.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            Study Session
          </Typography>
        </Box>
      </Box>

      {/* Session Stats */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Progress</Typography>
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
          value={sessionStats.studied > 0 ? (sessionStats.studied / (sessionStats.studied + 1)) * 100 : 0}
          sx={{ mt: 2 }}
        />
      </Paper>

      {/* Flashcard */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Card {sessionStats.studied + 1} of {deck.cardCount}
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

      {/* Review Buttons - Show only when flipped */}
      {isFlipped && (
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            How well did you know this?
          </Typography>
          <ReviewButtons 
            onReview={handleReview} 
            disabled={submitReview.isPending} 
          />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
            0 = Forgot completely, 5 = Very easy
          </Typography>
        </Box>
      )}

      {/* Navigation Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Button
          startIcon={<RestartAltIcon />}
          onClick={() => navigate(`/decks/${deckId}`)}
          variant="outlined"
        >
          End Session
        </Button>
        
        {!isFlipped && (
          <Button 
            variant="contained" 
            onClick={handleFlip}
            size="large"
          >
            Show Answer
          </Button>
        )}
      </Box>
    </Box>
  );
};