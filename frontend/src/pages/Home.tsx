import React from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Paper,
} from '@mui/material';
import { Link } from 'react-router-dom';
import SchoolIcon from '@mui/icons-material/School';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import GroupIcon from '@mui/icons-material/Group';
import { useAuth } from '../context/AuthContext';

export const Home: React.FC = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: <SchoolIcon sx={{ fontSize: 40 }} color="primary" />,
      title: 'Spaced Repetition',
      description: 'Learn efficiently using the SM-2 algorithm for optimal memory retention.',
    },
    {
      icon: <LibraryBooksIcon sx={{ fontSize: 40 }} color="secondary" />,
      title: 'Organized Decks',
      description: 'Create and organize your study materials into customizable decks.',
    },
    {
      icon: <TrendingUpIcon sx={{ fontSize: 40 }} color="success" />,
      title: 'Track Progress',
      description: 'Monitor your learning progress with detailed statistics and analytics.',
    },
    {
      icon: <GroupIcon sx={{ fontSize: 40 }} color="warning" />,
      title: 'Share & Collaborate',
      description: 'Share your decks with others and collaborate on learning materials.',
    },
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Paper
        sx={{
          p: { xs: 4, md: 8 },
          mb: 6,
          background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
          color: 'white',
          borderRadius: 2,
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h2" component="h1" gutterBottom fontWeight="bold">
            Master Anything with StudyDeck
          </Typography>
          <Typography variant="h5" gutterBottom sx={{ mb: 4, opacity: 0.9 }}>
            An intelligent flashcard app that uses spaced repetition to help you remember more.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            {user ? (
              <>
                <Button
                  component={Link}
                  to="/decks"
                  variant="contained"
                  size="large"
                  sx={{
                    bgcolor: 'white',
                    color: '#1976d2',
                    '&:hover': { bgcolor: '#f5f5f5' },
                  }}
                >
                  Go to Dashboard
                </Button>
                <Button
                  component={Link}
                  to="/decks/new"
                  variant="outlined"
                  size="large"
                  sx={{ color: 'white', borderColor: 'white' }}
                >
                  Create Deck
                </Button>
              </>
            ) : (
              <>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  size="large"
                  sx={{
                    bgcolor: 'white',
                    color: '#1976d2',
                    '&:hover': { bgcolor: '#f5f5f5' },
                  }}
                >
                  Get Started Free
                </Button>
                <Button
                  component={Link}
                  to="/login"
                  variant="outlined"
                  size="large"
                  sx={{ color: 'white', borderColor: 'white' }}
                >
                  Login
                </Button>
              </>
            )}
          </Box>
        </Container>
      </Paper>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ mb: 8 }}>
        <Typography variant="h3" component="h2" align="center" gutterBottom>
          Why Choose StudyDeck?
        </Typography>
        <Typography variant="h6" color="text.secondary" align="center" sx={{ mb: 6 }}>
          Everything you need for effective learning
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid size = {{ xs: 12, sm: 6, md: 3}} key={index}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1, textAlign: 'center' }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      <Paper
        sx={{
          p: { xs: 4, md: 6 },
          background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
          color: 'white',
          borderRadius: 2,
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" component="h3" align="center" gutterBottom>
            Ready to Boost Your Learning?
          </Typography>
          <Typography variant="h6" align="center" sx={{ mb: 4, opacity: 0.9 }}>
            Join thousands of students and professionals who use StudyDeck to master their subjects.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              component={Link}
              to={user ? "/decks/new" : "/register"}
              variant="contained"
              size="large"
              sx={{
                bgcolor: 'white',
                color: '#4caf50',
                px: 4,
                '&:hover': { bgcolor: '#f5f5f5' },
              }}
            >
              {user ? 'Create Your First Deck' : 'Start Learning Now'}
            </Button>
          </Box>
        </Container>
      </Paper>
    </Box>
  );
};