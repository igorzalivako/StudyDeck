import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Fade,
} from '@mui/material';

interface FlashcardProps {
  frontText: string;
  backText: string;
  example?: string;
  isFlipped: boolean;
}

export const Flashcard: React.FC<FlashcardProps> = ({
  frontText,
  backText,
  example,
  isFlipped,
}) => {
  return (
    <Box sx={{ position: 'relative', height: 300, perspective: 1000 }}>
      <Fade in={!isFlipped} timeout={300}>
        <Paper
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            p: 3,
            backfaceVisibility: 'hidden',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transition: 'transform 0.6s',
            cursor: 'pointer',
          }}
          elevation={3}
        >
          <Typography variant="h5" component="div" align="center">
            {frontText}
          </Typography>
        </Paper>
      </Fade>
      
      <Fade in={isFlipped} timeout={300}>
        <Paper
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            p: 3,
            backfaceVisibility: 'hidden',
            transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(-180deg)',
            transition: 'transform 0.6s',
            cursor: 'pointer',
            overflow: 'auto',
          }}
          elevation={3}
        >
          <Typography variant="h5" component="div" align="center" gutterBottom>
            {backText}
          </Typography>
          
          {example && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Example:
              </Typography>
              <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
                {example}
              </Typography>
            </Box>
          )}
        </Paper>
      </Fade>
    </Box>
  );
};