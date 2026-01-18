import React from 'react';
import { Box, Typography, Card, CardContent, Button, Grid } from '@mui/material';
import { Link } from 'react-router-dom';
import SchoolIcon from '@mui/icons-material/School';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { useDecks } from '../hooks/useApi';

export const Study: React.FC = () => {
  const { data: decks = [] } = useDecks();

  const dueDecks = decks.filter(deck => deck.cardCount > 0);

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
                    {dueDecks.length}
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
                    ~45 min
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Estimated study time
                  </Typography>
                </Box>
              </Box>
            </Grid>
            <Grid size = {{ xs: 12, md: 4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TrendingUpIcon color="success" sx={{ mr: 2, fontSize: 40 }} />
                <Box>
                  <Typography variant="h4">
                    85%
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Retention rate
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
      
      {dueDecks.length === 0 ? (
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
          {dueDecks.slice(0, 6).map((deck) => (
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

      {/* Quick Study Options */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Quick Study
        </Typography>
        <Grid container spacing={2}>
          <Grid size = {{ xs: 12, sm: 6, md: 3}}>
            <Button
              component={Link}
              to="/decks"
              variant="outlined"
              fullWidth
              size="large"
            >
              All Decks
            </Button>
          </Grid>
          <Grid size = {{ xs: 12, sm: 6, md: 3}}>
            <Button
              component={Link}
              to="/study/new"
              variant="outlined"
              fullWidth
              size="large"
            >
              New Cards
            </Button>
          </Grid>
          <Grid size = {{ xs: 12, sm: 6, md: 3}}>
            <Button
              component={Link}
              to="/study/due"
              variant="outlined"
              fullWidth
              size="large"
            >
              Due Cards
            </Button>
          </Grid>
          <Grid size = {{ xs: 12, sm: 6, md: 3}}>
            <Button
              component={Link}
              to="/study/hard"
              variant="outlined"
              fullWidth
              size="large"
            >
              Hard Cards
            </Button>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};