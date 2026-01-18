import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { DeckShare } from '../../types';
import { DeckPermission } from '../../types';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface ShareListProps {
  shares: DeckShare[];
  loading?: boolean;
  onEditPermission?: (shareId: string, newPermission: DeckPermission) => void;
  onRemoveShare?: (shareId: string) => void;
}

export const ShareList: React.FC<ShareListProps> = ({
  shares,
  loading = false,
  onEditPermission,
  onRemoveShare,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedShare, setSelectedShare] = useState<DeckShare | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, share: DeckShare) => {
    setAnchorEl(event.currentTarget);
    setSelectedShare(share);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedShare(null);
  };

  const getPermissionLabel = (permission: DeckPermission) => {
    switch (permission) {
      case DeckPermission.Read: return 'Read only';
      case DeckPermission.Edit: return 'Can edit';
      case DeckPermission.Owner: return 'Owner';
      default: return 'Unknown';
    }
  };

  const getPermissionColor = (permission: DeckPermission) => {
    switch (permission) {
      case DeckPermission.Read: return 'default';
      case DeckPermission.Edit: return 'primary';
      case DeckPermission.Owner: return 'success';
      default: return 'default';
    }
  };

  const handleEditPermission = (newPermission: DeckPermission) => {
    if (selectedShare && onEditPermission) {
      onEditPermission(selectedShare.id, newPermission);
    }
    handleMenuClose();
  };

  const handleRemoveShare = () => {
    if (selectedShare && onRemoveShare) {
      onRemoveShare(selectedShare.id);
    }
    setDeleteConfirmOpen(false);
    handleMenuClose();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (shares.length === 0) {
    return (
      <Alert severity="info">
        This deck is not shared with anyone yet.
      </Alert>
    );
  }

  return (
    <Box>
      {shares.map((share) => (
        <Paper
          key={share.id}
          sx={{
            p: 2,
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Typography variant="body1" fontWeight="medium">
              User ID: {share.sharedWithUserId}
            </Typography>
            <Chip
              label={getPermissionLabel(share.permission)}
              color={getPermissionColor(share.permission)}
              size="small"
              sx={{ mt: 1 }}
            />
          </Box>
          
          <Box>
            <IconButton
              size="small"
              onClick={(e) => handleMenuOpen(e, share)}
            >
              <MoreVertIcon />
            </IconButton>
          </Box>
        </Paper>
      ))}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleEditPermission(DeckPermission.Read)}>
          <EditIcon sx={{ mr: 1 }} fontSize="small" />
          Set to Read only
        </MenuItem>
        <MenuItem onClick={() => handleEditPermission(DeckPermission.Edit)}>
          <EditIcon sx={{ mr: 1 }} fontSize="small" />
          Set to Can edit
        </MenuItem>
        <MenuItem onClick={() => setDeleteConfirmOpen(true)}>
          <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
          Remove access
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={deleteConfirmOpen}
        title="Remove Access"
        message="Are you sure you want to remove access for this user?"
        onConfirm={handleRemoveShare}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
    </Box>
  );
};