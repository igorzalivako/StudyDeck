import React from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  LinearProgress,
  Button,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { Link } from 'react-router-dom';
import { useDecks } from '../hooks/useApi';

export const Dashboard: React.FC = () => {
  const { data: decks = [], isLoading } = useDecks();

  const stats = {
    totalDecks: decks.length,
    totalCards: decks.reduce((sum, deck) => sum + deck.cardCount, 0),
    dueCards: decks.reduce((sum, deck) => sum + Math.floor(deck.cardCount * 0.3), 0), // Пример
    studyTime: '45 min',
  };

  const recentDecks = decks.slice(0, 3);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <LibraryBooksIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Total Decks</Typography>
              </Box>
              <Typography variant="h3">{stats.totalDecks}</Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <SchoolIcon color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Total Cards</Typography>
              </Box>
              <Typography variant="h3">{stats.totalCards}</Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <TrendingUpIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h6">Due Cards</Typography>
              </Box>
              <Typography variant="h3">{stats.dueCards}</Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <AccessTimeIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6">Study Time</Typography>
              </Box>
              <Typography variant="h3">{stats.studyTime}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Decks */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h5">Recent Decks</Typography>
          <Button component={Link} to="/decks" variant="outlined">
            View All
          </Button>
        </Box>
        
        <Grid container spacing={3}>
          {recentDecks.map((deck) => (
            <Grid size = {{ xs: 12, md: 4 }} key={deck.id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {deck.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {deck.cardCount} cards
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={deck.cardCount > 0 ? 50 : 0}
                    sx={{ mb: 2 }}
                  />
                  <Button
                    component={Link}
                    to={`/decks/${deck.id}/study`}
                    variant="contained"
                    fullWidth
                    size="small"
                  >
                    Study Now
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
          
          {recentDecks.length === 0 && !isLoading && (
            <Grid size = {{ xs: 12 }}>
              <Typography variant="body1" color="text.secondary" align="center" sx={{ py: 4 }}>
                No decks yet. Create your first deck to start learning!
              </Typography>
            </Grid>
          )}
        </Grid>
      </Paper>

      {/* Quick Actions */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={2}>
          <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
            <Button
              component={Link}
              to="/decks/new"
              variant="contained"
              fullWidth
              size="large"
            >
              Create Deck
            </Button>
          </Grid>
          <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
            <Button
              component={Link}
              to="/study"
              variant="outlined"
              fullWidth
              size="large"
            >
              Start Study
            </Button>
          </Grid>
          <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
            <Button
              component={Link}
              to="/decks"
              variant="outlined"
              fullWidth
              size="large"
            >
              Browse Decks
            </Button>
          </Grid>
          <Grid size = {{ xs: 12, sm: 6, md: 3 }}>
            <Button
              component={Link}
              to="/shared"
              variant="outlined"
              fullWidth
              size="large"
            >
              Shared Decks
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};