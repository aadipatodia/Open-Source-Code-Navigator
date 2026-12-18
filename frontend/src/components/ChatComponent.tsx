// Chat component — message thread, input box, typing indicator, and suggested prompts.
import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, CircularProgress, IconButton, Paper, Stack, TextField, Typography } from '@mui/material';
import { SendRounded } from '@mui/icons-material';

import { brand, fonts, palette } from '../theme';
import { MarkdownRenderer } from '../ui';
import { ChatMessage } from '../types';

interface ChatComponentProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  messages: ChatMessage[];
  placeholder?: string;
  suggestedPrompts?: string[];
  onClear?: () => void;
  /** Render in a compact (sidebar-style) layout when true. */
  compact?: boolean;
  /** Messages the model currently remembers, out of `historyLimit`. */
  historyUsed?: number;
  historyLimit?: number;
}

/** Chat thread with auto-scroll, a thinking indicator, history counter, and clear button. */
const ChatComponent: React.FC<ChatComponentProps> = ({
  onSendMessage,
  isLoading,
  messages,
  placeholder = 'Ask about a project, an error message, or a piece of code',
  suggestedPrompts = [],
  onClear,
  compact = false,
  historyUsed,
  historyLimit,
}) => {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = (text?: string) => {
    const value = (text ?? input).trim();
    if (!value || isLoading) return;
    onSendMessage(value);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      <Paper sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Box
          role="log"
          aria-live="polite"
          sx={{
            flex: 1,
            overflowY: 'auto',
            px: compact ? 1.5 : { xs: 2, md: 4 },
            py: compact ? 1.5 : { xs: 2, md: 3 },
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
          }}
        >
          {messages.length === 0 && (
            <EmptyState suggestedPrompts={suggestedPrompts} onSelect={(p) => handleSend(p)} compact={compact} />
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} compact={compact} />
          ))}

          {isLoading && (
            <Stack direction="row" spacing={1.25} alignItems="center" sx={{ color: brand.textMuted }}>
              <CircularProgress size={16} thickness={5} />
              <Typography variant="body2">Thinking…</Typography>
            </Stack>
          )}

          <div ref={bottomRef} />
        </Box>

        {messages.length > 0 && onClear && !compact && (
          <Box
            sx={{
              px: { xs: 2, md: 4 },
              py: 1,
              borderTop: `1px solid ${brand.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Typography variant="body2" sx={{ color: brand.textMuted }}>
              {historyLimit ? `Remembers your last ${historyUsed ?? 0} of ${historyLimit} messages` : ''}
            </Typography>
            <Button size="small" variant="text" onClick={onClear}>
              Clear conversation
            </Button>
          </Box>
        )}
      </Paper>

      <Box sx={{ mt: 1.5, display: 'flex', alignItems: 'flex-end', gap: 1 }}>
        <TextField
          fullWidth
          multiline
          maxRows={6}
          minRows={1}
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          inputProps={{ 'aria-label': 'Your question' }}
        />
        <IconButton
          onClick={() => handleSend()}
          disabled={isLoading || !input.trim()}
          aria-label="Send"
          sx={{
            width: 56,
            height: 56,
            flexShrink: 0,
            bgcolor: palette.pine,
            color: '#FFFFFF',
            '&:hover': { bgcolor: palette.pineDeep, color: '#FFFFFF' },
            '&.Mui-disabled': { bgcolor: palette.contour, color: palette.lichen },
          }}
        >
          <SendRounded />
        </IconButton>
      </Box>
    </Box>
  );
};

/** First view of the chat: what it is for, and a few questions to start with. */
const EmptyState: React.FC<{
  suggestedPrompts: string[];
  onSelect: (prompt: string) => void;
  compact?: boolean;
}> = ({ suggestedPrompts, onSelect, compact }) => (
  <Box sx={{ my: 'auto', py: compact ? 2 : 4, maxWidth: 620 }}>
    <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: compact ? '1.15rem' : '1.5rem' }}>
      Ask anything about code
    </Typography>
    {!compact && (
      <Typography sx={{ color: brand.textMuted, mt: 0.75 }}>
        Errors, concepts, Git, a project you are reading. It answers programming and open-source questions only.
      </Typography>
    )}
    {suggestedPrompts.length > 0 && (
      <Stack spacing={1} sx={{ mt: 2.5 }} alignItems="flex-start">
        {suggestedPrompts.map((p) => (
          <Button
            key={p}
            variant="outlined"
            onClick={() => onSelect(p)}
            sx={{ justifyContent: 'flex-start', textAlign: 'left', fontWeight: 400, maxWidth: '100%' }}
          >
            {p}
          </Button>
        ))}
      </Stack>
    )}
  </Box>
);

/** Single message: your questions as pine bubbles on the right, answers as plain prose. */
const MessageBubble: React.FC<{ message: ChatMessage; compact?: boolean }> = ({ message, compact }) => {
  // Notices come from the app, not the model, so they sit apart from the thread.
  if (message.sender === 'system') {
    return (
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box sx={{ flex: 1, borderTop: `1px dashed ${palette.contourStrong}` }} />
        <Typography variant="body2" sx={{ color: brand.textMuted, textAlign: 'center', maxWidth: 420 }}>
          {message.text}
        </Typography>
        <Box sx={{ flex: 1, borderTop: `1px dashed ${palette.contourStrong}` }} />
      </Stack>
    );
  }

  if (message.sender === 'user') {
    return (
      <Box
        sx={{
          alignSelf: 'flex-end',
          maxWidth: compact ? '88%' : '70%',
          px: 1.75,
          py: 1.1,
          borderRadius: '12px 12px 4px 12px',
          bgcolor: palette.pine,
          color: '#FFFFFF',
        }}
      >
        <Typography sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{message.text}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ alignSelf: 'stretch', pl: 2, borderLeft: `3px solid ${palette.blaze}`, wordBreak: 'break-word' }}>
      <MarkdownRenderer content={message.text} />
    </Box>
  );
};

export default ChatComponent;
