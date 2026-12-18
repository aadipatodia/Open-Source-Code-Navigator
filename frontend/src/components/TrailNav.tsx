// Top navigation — the app's pages drawn as stops along a trail, with the current stop blazed.
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Avatar,
  Box,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';
import { CloseRounded, MenuRounded } from '@mui/icons-material';

import { fonts, palette } from '../theme';
import { useAuth } from '../context/AuthContext';

export const STOPS = [
  { to: '/', label: 'Start', description: 'Your route to a first contribution' },
  { to: '/issues', label: 'Find an issue', description: 'Beginner tasks that match your skills' },
  { to: '/explore', label: 'Explore a project', description: 'Browse any public repository' },
  { to: '/analyze', label: 'Check code', description: 'Explain and review a snippet' },
  { to: '/chat', label: 'Ask', description: 'Programming questions, answered' },
];

const isCurrent = (to: string, pathname: string) =>
  to === '/' ? pathname === '/' : pathname.startsWith(to);

/** The Code Scout mark: a trail blaze painted on a post. */
export const BlazeMark: React.FC<{ size?: number; onDark?: boolean }> = ({ size = 28, onDark = false }) => (
  <Box
    component="svg"
    viewBox="0 0 28 28"
    width={size}
    height={size}
    aria-hidden
    sx={{ flexShrink: 0, display: 'block' }}
  >
    <rect x="1" y="1" width="26" height="26" rx="6" fill={onDark ? palette.sheet : palette.pine} />
    <rect x="10" y="5.5" width="8" height="17" rx="2" fill={palette.blaze} />
  </Box>
);

const Wordmark: React.FC = () => (
  <Box
    component={NavLink}
    to="/"
    sx={{ display: 'flex', alignItems: 'center', gap: 1.25, textDecoration: 'none', color: palette.ink, flexShrink: 0 }}
  >
    <BlazeMark />
    <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: '1.4rem', lineHeight: 1 }}>
      Code Scout
    </Typography>
  </Box>
);

/** A stop on the trail: a marker on the dashed line, with its name under it. */
const Stop: React.FC<{ to: string; label: string; current: boolean }> = ({ to, label, current }) => (
  <Box
    component={NavLink}
    to={to}
    end={to === '/'}
    aria-current={current ? 'page' : undefined}
    sx={{
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 0.75,
      px: 1.5,
      py: 0.75,
      minWidth: 96,
      textDecoration: 'none',
      color: current ? palette.ink : palette.moss,
      borderRadius: 2,
      '&:hover': { color: palette.ink },
      '&:hover .stop-marker': { borderColor: palette.pine },
      '&:focus-visible': { outline: `3px solid ${palette.blaze}`, outlineOffset: 0 },
    }}
  >
    <Box
      className="stop-marker"
      sx={{
        width: current ? 16 : 12,
        height: current ? 16 : 12,
        mt: current ? 0 : '2px',
        mb: current ? 0 : '2px',
        borderRadius: '50%',
        bgcolor: current ? palette.blaze : palette.sheet,
        border: `2px solid ${current ? palette.ink : palette.contourStrong}`,
        transition: 'border-color 120ms ease',
      }}
    />
    <Typography sx={{ fontSize: '0.9rem', fontWeight: current ? 700 : 400, whiteSpace: 'nowrap', lineHeight: 1.2 }}>
      {label}
    </Typography>
  </Box>
);

const UserMenu: React.FC = () => {
  const { user, logout } = useAuth();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const name = user?.name || user?.email || 'You';
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <>
      <IconButton
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-label="Account"
        aria-haspopup="menu"
        sx={{ p: 0.5 }}
      >
        <Avatar
          src={user?.picture || undefined}
          sx={{ width: 34, height: 34, bgcolor: palette.pine, color: '#FFFFFF', fontWeight: 700, fontSize: '0.95rem' }}
        >
          {initial}
        </Avatar>
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ px: 2, py: 1, maxWidth: 260 }}>
          <Typography sx={{ fontWeight: 700 }} noWrap>
            {user?.name || 'Signed in'}
          </Typography>
          {user?.email && (
            <Typography variant="body2" sx={{ color: palette.moss }} noWrap>
              {user.email}
            </Typography>
          )}
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setAnchor(null);
            logout();
          }}
        >
          Sign out
        </MenuItem>
      </Menu>
    </>
  );
};

/** Top bar with the trail navigation on wide screens and a drawer on narrow ones. */
const TrailNav: React.FC = () => {
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        bgcolor: palette.sheet,
        borderBottom: `1px solid ${palette.contour}`,
      }}
    >
      <Box
        sx={{
          maxWidth: 1240,
          mx: 'auto',
          px: { xs: 2, md: 4 },
          height: { xs: 64, md: 76 },
          display: 'flex',
          alignItems: 'center',
          gap: 3,
        }}
      >
        <IconButton
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation"
          sx={{ display: { xs: 'inline-flex', md: 'none' }, ml: -1 }}
        >
          <MenuRounded />
        </IconButton>

        <Wordmark />

        {/* The trail: a dashed path with each page as a stop on it */}
        <Box
          component="nav"
          aria-label="Main"
          sx={{
            flex: 1,
            display: { xs: 'none', md: 'flex' },
            justifyContent: 'center',
          }}
        >
          <Box sx={{ position: 'relative', display: 'flex' }}>
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                left: 48,
                right: 48,
                top: 21,
                borderTop: `2px dashed ${palette.contourStrong}`,
              }}
            />
            {STOPS.map((s) => (
              <Stop key={s.to} to={s.to} label={s.label} current={isCurrent(s.to, pathname)} />
            ))}
          </Box>
        </Box>

        <Box sx={{ ml: { xs: 'auto', md: 0 } }}>
          <UserMenu />
        </Box>
      </Box>

      {/* Narrow screens: the same trail, drawn top to bottom */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 300, borderRadius: 0, border: 0, bgcolor: palette.sheet } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2.5, py: 2 }}>
          <Wordmark />
          <IconButton onClick={() => setDrawerOpen(false)} aria-label="Close navigation">
            <CloseRounded />
          </IconButton>
        </Box>
        <Box component="nav" aria-label="Main" sx={{ position: 'relative', px: 2.5, py: 1 }}>
          <Box
            aria-hidden
            sx={{ position: 'absolute', left: 33, top: 30, bottom: 30, borderLeft: `2px dashed ${palette.contourStrong}` }}
          />
          {STOPS.map((s) => {
            const current = isCurrent(s.to, pathname);
            return (
              <Box
                key={s.to}
                component={NavLink}
                to={s.to}
                end={s.to === '/'}
                onClick={() => setDrawerOpen(false)}
                aria-current={current ? 'page' : undefined}
                sx={{
                  position: 'relative',
                  display: 'flex',
                  gap: 2,
                  alignItems: 'flex-start',
                  py: 1.5,
                  textDecoration: 'none',
                  color: palette.ink,
                  '&:focus-visible': { outline: `3px solid ${palette.blaze}` },
                }}
              >
                <Box
                  sx={{
                    mt: '4px',
                    ml: '6px',
                    width: 16,
                    height: 16,
                    flexShrink: 0,
                    borderRadius: '50%',
                    bgcolor: current ? palette.blaze : palette.sheet,
                    border: `2px solid ${current ? palette.ink : palette.contourStrong}`,
                  }}
                />
                <Box>
                  <Typography sx={{ fontWeight: current ? 700 : 400 }}>{s.label}</Typography>
                  <Typography variant="body2" sx={{ color: palette.moss }}>
                    {s.description}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Drawer>
    </Box>
  );
};

export default TrailNav;
