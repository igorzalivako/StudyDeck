import React, { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, Button, Grid } from '@mui/material';
import { Link } from 'react-router-dom';
import SchoolIcon from '@mui/icons-material/School';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useDecks } from '../hooks/useApi';
import type { Deck } from '../types';
import { studyApi } from '../api/study';

interface DeckWithDueCards extends Deck {
  dueCardsCount: number;
  estimatedTime: number;
}

export const Study: React.FC = () => {
  const { data: decks = [] } = useDecks();
  const [decksWithDueCards, setDecksWithDueCards] = useState<DeckWithDueCards[]>([]);
  const [, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);
  const [totalStats, setTotalStats] = useState({
    totalDueCards: 0,
    totalEstimatedTime: 0,
    decksWithCards: 0,
  });
  
  useEffect(() => {
    const loadDueCards = async () => {
      if (decks.length === 0) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const results: DeckWithDueCards[] = [];
        let totalDueCards = 0;
        let totalEstimatedTime = 0;
        let decksWithCards = 0;

        for (const deck of decks) {
          try {
            const response = await studyApi.getDueCards(deck.id);
            if (response.data.success && response.data.data) {
              const dueCards = response.data.data;
              const dueCardsCount = dueCards.length;
              
              if (dueCardsCount > 0) {
                const estimatedTime = Math.ceil((dueCardsCount * 25) / 60); 
                
                results.push({
                  ...deck,
                  dueCardsCount,
                  estimatedTime,
                });
                
                totalDueCards += dueCardsCount;
                totalEstimatedTime += estimatedTime;
                decksWithCards++;
              }
            }
          } catch (err) {
            console.error(`Failed to load due cards for deck ${deck.id}:`, err);
          }
        }

        results.sort((a, b) => b.dueCardsCount - a.dueCardsCount);
        
        setDecksWithDueCards(results);
        setTotalStats({
          totalDueCards,
          totalEstimatedTime,
          decksWithCards,
        });
      } catch (err) {
        console.error('Failed to load study data:', err);
        setError('Failed to load study information');
      } finally {
        setLoading(false);
      }
    };

    loadDueCards();
  }, [decks]);

    const formatTime = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours}h`;
    }
    return `${hours}h ${remainingMinutes}m`;
  };
  
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Study
      </Typography>

      {/* Due Cards Summary */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Today's Study Plan
          </Typography>
          <Grid container spacing={3}>
            <Grid size = {{ xs: 12, md: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <SchoolIcon color="primary" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4">
                    {decksWithDueCards.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Decks with due cards
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid size = {{ xs: 12, md: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <AccessTimeIcon color="secondary" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4">
                    {formatTime(totalStats.totalEstimatedTime)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Estimated study time
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Decks with Due Cards */}
      <Typography variant="h5" gutterBottom>
        Decks Ready for Review
      </Typography>
      
      {decksWithDueCards.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            No cards due for review right now.
          </Typography>
          <Button
            variant="contained"
            component={Link}
            to="/decks"
            sx={{ mt: 2 }}
          >
            Browse Decks
          </Button>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {decksWithDueCards.slice(0, 6).map((deck) => (
            <Grid size = {{ xs: 12, sm: 6, md: 4}} key={deck.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {deck.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {deck.cardCount} cards total
                  </Typography>
                  <Button
                    component={Link}
                    to={`/decks/${deck.id}/study`}
                    variant="contained"
                    fullWidth
                    startIcon={<SchoolIcon />}
                  >
                    Start Review
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};