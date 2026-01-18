import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { PrivateRoute } from './components/common/PrivateRoute';
import {
  Home,
  Login,
  Register,
  Dashboard,
  Decks,
  DeckDetail,
  Study,
  Settings,
} from './pages';

import { StudySession } from './components/study/StudySession';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Protected routes with layout */}
      <Route path="/" element={
        <PrivateRoute>
          <Layout>
            <Home />
          </Layout>
        </PrivateRoute>
      } />
      
      <Route path="/dashboard" element={
        <PrivateRoute>
          <Layout>
            <Dashboard />
          </Layout>
        </PrivateRoute>
      } />
      
      <Route path="/decks" element={
        <PrivateRoute>
          <Layout>
            <Decks />
          </Layout>
        </PrivateRoute>
      } />
      
      <Route path="/decks/:id" element={
        <PrivateRoute>
          <Layout>
            <DeckDetail />
          </Layout>
        </PrivateRoute>
      } />
      
      <Route path="/decks/:deckId/study" element={
        <PrivateRoute>
          <Layout>
            <StudySession />
          </Layout>
        </PrivateRoute>
      } />
      
      <Route path="/study" element={
        <PrivateRoute>
          <Layout>
            <Study />
          </Layout>
        </PrivateRoute>
      } />
      
      <Route path="/settings" element={
        <PrivateRoute>
          <Layout>
            <Settings />
          </Layout>
        </PrivateRoute>
      } />
      
      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};