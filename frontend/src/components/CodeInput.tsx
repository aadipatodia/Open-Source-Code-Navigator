// Code input — paste a snippet, get an AI explanation and optional corrected code.
import React, { useState } from 'react';
import {
  Paper,
  TextField,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  Stack,
  Tooltip,
  Divider,
} from '@mui/material';
import { ContentCopyRounded } from '@mui/icons-material';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

import { brand, fonts, palette } from '../theme';
import { apiClient, getApiError } from '../api';
import { useCopyToClipboard, MarkdownRenderer } from '../ui';

interface AnalysisResponse {
  is_correct: boolean;
  explanation: string;
  corrected_code?: string | null;
}

interface CodeInputProps {
  /** Optional callback fired with the AI explanation after a successful analysis. */
  onAnalysisComplete?: (preview: string) => void;
}

const SAMPLE_CODE = `def factorial(n)
    if n == 0:
        return 1
    else
        return n * factorial(n-1)`;

const SAMPLE_CONTEXT =
  'A Python function to calculate factorial. I think there might be a syntax error.';

/** Form for pasting code, calling the analysis API, and displaying results. */
const CodeInput: React.FC<CodeInputProps> = ({ onAnalysisComplete }) => {
  const [code, setCode] = useState('');
  const [context, setContext] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { copy, copiedKey } = useCopyToClipboard();

  const loadSample = () => {
    setCode(SAMPLE_CODE);
    setContext(SAMPLE_CONTEXT);
    setAnalysis(null);
    setError(null);
  };

  const reset = () => {
    setCode('');
    setContext('');
    setAnalysis(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    const trimmed = code.trim();
    if (!trimmed) {
      setError('Please paste in some code to analyze.');
      return;
    }
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const body = new URLSearchParams();
      body.append('code', trimmed);
      body.append('context', context);

      const response = await apiClient.post<AnalysisResponse>('/api/explain/code', body, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });
      setAnalysis(response.data);
      onAnalysisComplete?.(response.data.explanation.slice(0, 120));
    } catch (err: unknown) {
      setError(getApiError(err, 'Failed to analyze code.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Input card */}
      <Paper sx={{ p: { xs: 2, sm: 2.5 } }}>
        <TextField
          fullWidth
          label="What the code is for (optional)"
          placeholder="For example: a checkout handler called from /api/buy"
          value={context}
          onChange={(e) => setContext(e.target.value)}
          size="small"
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Code"
          multiline
          minRows={9}
          maxRows={18}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          InputProps={{
            sx: {
              fontFamily: fonts.mono,
              fontSize: '0.9rem',
              bgcolor: palette.surfaceCode,
            },
          }}
        />

        <Stack
          direction="row"
          spacing={1.25}
          sx={{ mt: 2 }}
          flexWrap="wrap"
          useFlexGap
        >
          <Button
            variant="contained"
            onClick={handleAnalyze}
            disabled={loading || !code.trim()}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            {loading ? 'Checking…' : 'Check code'}
          </Button>
          <Button
            variant="outlined"
            onClick={loadSample}
            disabled={loading}
          >
            Use an example
          </Button>
          <Button
            variant="text"
            onClick={reset}
            disabled={loading || (!code && !context && !analysis)}
          >
            Clear
          </Button>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* Output card */}
      {analysis && (
        <Paper
          sx={{
            p: { xs: 2, sm: 3 },
            borderLeft: `4px solid ${analysis.is_correct ? palette.success : palette.warning}`,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography component="h2" sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.4rem' }}>
                {analysis.is_correct ? 'No problems found' : 'Problems found'}
              </Typography>
              <Typography variant="body2" sx={{ color: brand.textMuted, mt: 0.25 }}>
                {analysis.is_correct
                  ? 'Here is what the code does.'
                  : 'Here is what the code does, what is wrong with it, and a corrected version.'}
              </Typography>
            </Box>
            <Tooltip title={copiedKey === 'explanation' ? 'Copied' : 'Copy explanation'} arrow>
              <IconButton size="small" onClick={() => copy(analysis.explanation, 'explanation')} aria-label="Copy explanation">
                <ContentCopyRounded sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Stack>

          <MarkdownRenderer content={analysis.explanation} />

          {!analysis.is_correct && analysis.corrected_code && (
            <>
              <Divider sx={{ my: 3, borderColor: brand.border }} />
              <Stack direction="row" alignItems="center" sx={{ mb: 1 }} spacing={1}>
                <Typography component="h3" sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.15rem' }}>
                  Corrected code
                </Typography>
                <Box sx={{ flex: 1 }} />
                <Tooltip title={copiedKey === 'corrected' ? 'Copied' : 'Copy corrected code'} arrow>
                  <IconButton
                    size="small"
                    onClick={() => copy(analysis.corrected_code!, 'corrected')}
                    aria-label="Copy corrected code"
                  >
                    <ContentCopyRounded sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
              <Box
                sx={{
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: `1px solid ${palette.contour}`,
                }}
              >
                <SyntaxHighlighter
                  language="auto"
                  style={oneLight as any}
                  customStyle={{
                    margin: 0,
                    padding: '14px 18px',
                    background: palette.surfaceCode,
                    fontSize: '0.85rem',
                  }}
                  codeTagProps={{
                    style: { fontFamily: fonts.mono },
                  }}
                >
                  {analysis.corrected_code}
                </SyntaxHighlighter>
              </Box>
            </>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default CodeInput;
