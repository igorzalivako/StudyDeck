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
    <Box sx={{ position: 'relative', minHeight: 300, perspective: 1000 }}>
      {/* Front side */}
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
          <Typography 
            variant="h4" 
            component="div" 
            align="center"
            sx={{ wordBreak: 'break-word' }}
          >
            {frontText}
          </Typography>
        </Paper>
      </Fade>
      
      {/* Back side */}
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
          <Typography 
            variant="h4" 
            component="div" 
            align="center" 
            gutterBottom
            sx={{ wordBreak: 'break-word' }}
          >
            {backText}
          </Typography>
          
          {example && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Example:
              </Typography>
              <Typography variant="body1" sx={{ fontStyle: 'italic', wordBreak: 'break-word' }}>
                {example}
              </Typography>
            </Box>
          )}
        </Paper>
      </Fade>
    </Box>
  );
};