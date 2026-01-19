import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';
import { RegistrationLayout } from './components/layout/RegistrationLayout'
import { PrivateRoute } from './components/common/PrivateRoute';
import {
  Login,
  Register,
  Dashboard,
  Decks,
  DeckDetail,
  Study,
  Settings,
  StudySession,
  Shared
} from './pages';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 минут
      retry: 1,
    },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<RegistrationLayout><Login /></RegistrationLayout>} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected routes */}
              <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
              <Route path="/decks/new" element={<PrivateRoute><Layout><Decks createNew={true}></Decks></Layout></PrivateRoute>}></Route>
              <Route path="/decks/:deckId/study" element={<PrivateRoute><Layout><StudySession /></Layout></PrivateRoute>} />
              <Route path="/decks" element={<PrivateRoute><Layout><Decks /></Layout></PrivateRoute>} />
              <Route path="/decks/:id" element={<PrivateRoute><Layout><DeckDetail /></Layout></PrivateRoute>} />
              <Route path="/study" element={<PrivateRoute><Layout><Study /></Layout></PrivateRoute>} />
              <Route path="/settings" element={<PrivateRoute><Layout><Settings /></Layout></PrivateRoute>} />
              <Route path="/shared" element={<PrivateRoute><Layout><Shared></Shared></Layout></PrivateRoute>}></Route>
              {/* Redirect to home for unknown routes */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default App;