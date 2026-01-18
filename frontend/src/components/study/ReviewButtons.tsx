import React from 'react';
import {
  Box,
  Button,
  Tooltip,
  Rating,
  Typography,
} from '@mui/material';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import SentimentDissatisfiedIcon from '@mui/icons-material/SentimentDissatisfied';
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral';
import SentimentSatisfiedIcon from '@mui/icons-material/SentimentSatisfied';
import SentimentVerySatisfiedIcon from '@mui/icons-material/SentimentVerySatisfied';

interface ReviewButtonsProps {
  onReview: (quality: number) => void;
  disabled?: boolean;
}

const ratingLabels: { [index: string]: string } = {
  0: 'Forgot completely',
  1: 'Very difficult',
  2: 'Difficult',
  3: 'Good',
  4: 'Easy',
  5: 'Very easy',
};

export const ReviewButtons: React.FC<ReviewButtonsProps> = ({
  onReview,
  disabled = false,
}) => {
  const [hover, setHover] = React.useState(-1);

  const customIcons: {
    [index: string]: {
      icon: React.ReactElement;
      label: string;
    };
  } = {
    0: {
      icon: <SentimentVeryDissatisfiedIcon color="error" />,
      label: 'Forgot completely',
    },
    1: {
      icon: <SentimentDissatisfiedIcon color="error" />,
      label: 'Very difficult',
    },
    2: {
      icon: <SentimentNeutralIcon color="warning" />,
      label: 'Difficult',
    },
    3: {
      icon: <SentimentNeutralIcon color="warning" />,
      label: 'Good',
    },
    4: {
      icon: <SentimentSatisfiedIcon color="success" />,
      label: 'Easy',
    },
    5: {
      icon: <SentimentVerySatisfiedIcon color="success" />,
      label: 'Very easy',
    },
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Rating
        name="review-quality"
        value={-1}
        max={5}
        onChange={(_event, newValue) => {
            if (newValue !== null) {
            onReview(newValue);
            }
        }}
        onChangeActive={(_event, newHover) => {
            setHover(newHover);
        }}
        IconContainerComponent={(props) => {
            const { value, ...other } = props;
            return (
            <span {...other}>
                {customIcons[value]?.icon || <SentimentNeutralIcon />}
            </span>
            );
        }}
        emptyIcon={<SentimentNeutralIcon />}
        disabled={disabled}
        size="large"
      />
      
      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
        {ratingLabels[hover !== -1 ? hover : 3]}
      </Typography>
      
      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        {[0, 1, 2, 3, 4, 5].map((value) => (
          <Tooltip key={value} title={ratingLabels[value]}>
            <Button
              variant="outlined"
              onClick={() => onReview(value)}
              disabled={disabled}
              sx={{
                minWidth: 'auto',
                p: 1.5,
              }}
            >
              {customIcons[value].icon}
            </Button>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
};