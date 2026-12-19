// Chat component — AI assistant thread with a welcome screen, suggestion cards and a composer.
import React, { useEffect, useRef, useState } from 'react';
import { Box, Button, IconButton, InputBase, Paper, Stack, Typography } from '@mui/material';
import { ArrowUpwardRounded, AutoAwesomeOutlined, DeleteOutlineRounded } from '@mui/icons-material';

import { palette } from '../theme';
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

/** The assistant's avatar: a dark tile with a sparkle. */
const AssistantAvatar: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Box
    sx={{
      width: size,
      height: size,
      borderRadius: '8px',
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      bgcolor: palette.pine,
      color: '#FFFFFF',
    }}
  >
    <AutoAwesomeOutlined sx={{ fontSize: size * 0.55 }} />
  </Box>
);

/** Chat with the AI assistant: thread, thinking indicator, history counter and composer. */
const ChatComponent: React.FC<ChatComponentProps> = ({
  onSendMessage,
  isLoading,
  messages,
  placeholder = 'Message Code Scout…',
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const empty = messages.length === 0;

  return (
    <Paper sx={{ height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Toolbar */}
      {!compact && (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.25}
          sx={{ px: { xs: 2, sm: 2.5 }, height: 56, borderBottom: `1px solid ${palette.contour}`, flexShrink: 0 }}
        >
          <AssistantAvatar size={28} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', lineHeight: 1.2 }}>Code Scout assistant</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: palette.lichen, lineHeight: 1.2 }} noWrap>
              {historyLimit && !empty
                ? `Remembers your last ${historyUsed ?? 0} of ${historyLimit} messages`
                : 'Answers questions about code, Git and open source'}
            </Typography>
          </Box>
          {onClear && !empty && (
            <Button size="small" variant="text" startIcon={<DeleteOutlineRounded sx={{ fontSize: 18 }} />} onClick={onClear}>
              Clear chat
            </Button>
          )}
        </Stack>
      )}

      {/* Thread */}
      <Box
        role="log"
        aria-live="polite"
        sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: compact ? 1.5 : { xs: 2, sm: 4 }, py: compact ? 1.5 : 3 }}
      >
        <Box sx={{ maxWidth: 820, mx: 'auto', display: 'flex', flexDirection: 'column', gap: 3, minHeight: '100%' }}>
          {empty && <EmptyState suggestedPrompts={suggestedPrompts} onSelect={(p) => handleSend(p)} compact={compact} />}

          {messages.map((msg) => (
            <MessageRow key={msg.id} message={msg} compact={compact} />
          ))}

          {isLoading && (
            <Stack direction="row" spacing={1.5} alignItems="center">
              <AssistantAvatar />
              <Stack direction="row" spacing={0.5} aria-label="Thinking">
                {[0, 150, 300].map((delay) => (
                  <Box
                    key={delay}
                    sx={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      bgcolor: palette.lichen,
                      animation: 'cs-dot 1.2s ease-in-out infinite',
                      animationDelay: `${delay}ms`,
                      '@keyframes cs-dot': {
                        '0%, 80%, 100%': { opacity: 0.3 },
                        '40%': { opacity: 1 },
                      },
                    }}
                  />
                ))}
              </Stack>
            </Stack>
          )}
          <div ref={bottomRef} />
        </Box>
      </Box>

      {/* Composer */}
      <Box sx={{ px: compact ? 1.5 : { xs: 2, sm: 4 }, pb: compact ? 1.5 : 2.5, pt: 1, flexShrink: 0 }}>
        <Box
          sx={{
            maxWidth: 820,
            mx: 'auto',
            border: `1px solid ${palette.contour}`,
            borderRadius: '16px',
            bgcolor: palette.sheet,
            boxShadow: '0 1px 3px rgba(9,9,11,0.06)',
            px: 2,
            pt: 1.5,
            pb: 1,
            '&:focus-within': { borderColor: palette.contourStrong, boxShadow: '0 0 0 3px rgba(9,9,11,0.06)' },
          }}
        >
          <InputBase
            fullWidth
            multiline
            maxRows={6}
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            inputProps={{ 'aria-label': 'Message Code Scout' }}
            sx={{ fontSize: '0.92rem' }}
          />
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1 }}>
            <Typography sx={{ fontSize: '0.72rem', color: palette.lichen, display: { xs: 'none', sm: 'block' } }}>
              Enter to send, Shift + Enter for a new line
            </Typography>
            <IconButton
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              sx={{
                ml: 'auto',
                width: 34,
                height: 34,
                borderRadius: '50%',
                bgcolor: palette.pine,
                color: '#FFFFFF',
                '&:hover': { bgcolor: palette.pineDeep, color: '#FFFFFF' },
                '&.Mui-disabled': { bgcolor: palette.hover, color: palette.lichen },
              }}
            >
              <ArrowUpwardRounded sx={{ fontSize: 20 }} />
            </IconButton>
          </Stack>
        </Box>
      </Box>
    </Paper>
  );
};

/** Welcome screen: what the assistant does, with suggestions as cards. */
const EmptyState: React.FC<{
  suggestedPrompts: string[];
  onSelect: (prompt: string) => void;
  compact?: boolean;
}> = ({ suggestedPrompts, onSelect, compact }) => (
  <Box sx={{ my: 'auto', py: compact ? 2 : 4, textAlign: 'center' }}>
    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
      <AssistantAvatar size={compact ? 36 : 48} />
    </Box>
    <Typography sx={{ mt: 2, fontWeight: 600, fontSize: compact ? '1.05rem' : '1.4rem', letterSpacing: '-0.02em' }}>
      How can I help with your code?
    </Typography>
    <Typography sx={{ mt: 0.75, color: palette.lichen, fontSize: '0.9rem' }}>
      Ask about errors, Git, a concept, or a project you are reading.
    </Typography>
    {suggestedPrompts.length > 0 && (
      <Box
        sx={{
          mt: 3,
          display: 'grid',
          gap: 1.25,
          gridTemplateColumns: { xs: '1fr', sm: compact ? '1fr' : 'repeat(2, minmax(0, 1fr))' },
          textAlign: 'left',
        }}
      >
        {suggestedPrompts.map((p) => (
          <Box
            key={p}
            component="button"
            type="button"
            onClick={() => onSelect(p)}
            sx={{
              font: 'inherit',
              fontSize: '0.875rem',
              textAlign: 'left',
              color: palette.ink,
              bgcolor: palette.sheet,
              border: `1px solid ${palette.contour}`,
              borderRadius: '12px',
              px: 2,
              py: 1.5,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(9,9,11,0.04)',
              '&:hover': { bgcolor: palette.hover },
              '&:focus-visible': { outline: `2px solid ${palette.blaze}`, outlineOffset: 1 },
            }}
          >
            {p}
          </Box>
        ))}
      </Box>
    )}
  </Box>
);

/** One message: yours in a grey bubble on the right, the assistant's beside its avatar. */
const MessageRow: React.FC<{ message: ChatMessage; compact?: boolean }> = ({ message, compact }) => {
  // Notices come from the app, not the model, so they sit apart from the thread.
  if (message.sender === 'system') {
    return (
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box sx={{ flex: 1, borderTop: `1px solid ${palette.contour}` }} />
        <Typography sx={{ fontSize: '0.78rem', color: palette.lichen, textAlign: 'center', maxWidth: 420 }}>
          {message.text}
        </Typography>
        <Box sx={{ flex: 1, borderTop: `1px solid ${palette.contour}` }} />
      </Stack>
    );
  }

  if (message.sender === 'user') {
    return (
      <Box
        sx={{
          alignSelf: 'flex-end',
          maxWidth: compact ? '88%' : '75%',
          px: 2,
          py: 1.25,
          borderRadius: '16px',
          bgcolor: palette.hover,
          color: palette.ink,
        }}
      >
        <Typography sx={{ fontSize: '0.92rem', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{message.text}</Typography>
      </Box>
    );
  }

  return (
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <AssistantAvatar />
      <Box sx={{ minWidth: 0, flex: 1, pt: 0.25, wordBreak: 'break-word', '& .md-content': { fontSize: '0.92rem' } }}>
        <MarkdownRenderer content={message.text} />
      </Box>
    </Stack>
  );
};

export default ChatComponent;
