// Repository URL input — text field with suggestion chips and an "Analyze" button.
import React, { useState } from 'react';
import {
  Paper,
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  InputAdornment,
  Stack,
  Chip,
} from '@mui/material';
import { LinkRounded } from '@mui/icons-material';
import { brand, fonts } from '../theme';

export interface RepositoryInputProps {
  onRepositorySelect: (repoUrl: string) => Promise<void> | void;
  loading: boolean;
  error?: string;
  defaultValue?: string | null;
  /** Render in a compact mode for embedding inside other surfaces. */
  compact?: boolean;
}

const SUGGESTIONS = [
  'https://github.com/facebook/react',
  'https://github.com/vercel/next.js',
  'https://github.com/microsoft/vscode',
];

/** Form for entering a GitHub repo URL, with quick-pick suggestions. */
const RepositoryInput: React.FC<RepositoryInputProps> = ({
  onRepositorySelect,
  loading,
  error,
  defaultValue,
  compact,
}) => {
  const [repoUrl, setRepoUrl] = useState<string>(defaultValue || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (repoUrl.trim()) {
      onRepositorySelect(repoUrl.trim());
    }
  };

  return (
    <Paper sx={{ p: compact ? 2 : 2.5 }}>
      <Box component="form" onSubmit={handleSubmit}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        >
          <TextField
            fullWidth
            placeholder="https://github.com/username/repo"
            value={repoUrl}
            onChange={(e) => setRepoUrl(e.target.value)}
            disabled={loading}
            error={!!error}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LinkRounded sx={{ color: brand.textSubtle }} />
                </InputAdornment>
              ),
            }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={loading || !repoUrl.trim()}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
            sx={{ minWidth: 170, height: 56 }}
          >
            {loading ? 'Opening…' : 'Open repository'}
          </Button>
        </Stack>
      </Box>

      {!compact && (
        <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
          <Typography variant="body2" sx={{ color: brand.textSubtle, mr: 0.5, alignSelf: 'center' }}>
            Or try
          </Typography>
          {SUGGESTIONS.map((url) => (
            <Chip
              key={url}
              label={url.replace('https://github.com/', '')}
              size="small"
              onClick={() => setRepoUrl(url)}
              variant="outlined"
              sx={{ cursor: 'pointer', fontFamily: fonts.mono, fontWeight: 500 }}
              disabled={loading}
            />
          ))}
        </Stack>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Paper>
  );
};

export default RepositoryInput;
