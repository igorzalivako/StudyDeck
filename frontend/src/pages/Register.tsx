import React from 'react';
import { Container, Paper, Typography } from '@mui/material';
import { RegisterForm } from '../components/auth/RegisterFrom';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export const Register: React.FC = () => {
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <Container maxWidth="sm" >
      <Paper
        elevation={0}
        sx={{
          mt: 8,
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4" component="h1" gutterBottom>
          Join StudyDeck
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph align="center">
          Create your account to start learning with spaced repetition
        </Typography>
        <RegisterForm />
      </Paper>
    </Container>
  );
};