// App frame — the left sidebar and the top header, in the neutral dashboard style.
import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AccountTreeOutlined,
  AutoAwesomeOutlined,
  FactCheckOutlined,
  GridViewOutlined,
  LogoutOutlined,
  ManageSearchOutlined,
  MenuRounded,
  CodeRounded,
} from '@mui/icons-material';

import { palette } from '../theme';
import { useAuth } from '../context/AuthContext';

export const SIDEBAR_WIDTH = 256;

export const NAV = [
  { to: '/', label: 'Dashboard', icon: GridViewOutlined, title: 'Dashboard', description: 'Your progress towards a first contribution.' },
  { to: '/issues', label: 'Find issues', icon: ManageSearchOutlined, title: 'Find issues', description: 'Search open good first issues by your skills.' },
  { to: '/explore', label: 'Explore repository', icon: AccountTreeOutlined, title: 'Explore repository', description: 'Open any public GitHub repository and read its code.' },
  { to: '/analyze', label: 'Check code', icon: FactCheckOutlined, title: 'Check code', description: 'Get an explanation and a bug and security review of a snippet.' },
  { to: '/chat', label: 'Ask AI', icon: AutoAwesomeOutlined, title: 'Ask AI', description: 'Chat with the Code Scout assistant about code and open source.' },
];

const isCurrent = (to: string, pathname: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

/** The Code Scout logo: a dark tile with a code glyph, plus the name. */
export const Logo: React.FC<{ inverted?: boolean; subtitle?: boolean }> = ({ inverted = false, subtitle = true }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '8px',
        display: 'grid',
        placeItems: 'center',
        bgcolor: inverted ? '#FFFFFF' : palette.pine,
        color: inverted ? palette.pine : '#FFFFFF',
        flexShrink: 0,
      }}
    >
      <CodeRounded sx={{ fontSize: 20 }} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', lineHeight: 1.2, color: inverted ? '#FFFFFF' : palette.ink }}>
        Code Scout
      </Typography>
      {subtitle && (
        <Typography sx={{ fontSize: '0.75rem', lineHeight: 1.2, color: inverted ? 'rgba(255,255,255,0.6)' : palette.lichen }}>
          Open-source guide
        </Typography>
      )}
    </Box>
  </Box>
);

/** Sidebar contents: logo, navigation and the signed-in user. */
const SidebarContent: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const name = user?.name || 'Signed in';
  const initial = (user?.name || user?.email || 'C').trim().charAt(0).toUpperCase();

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: palette.sheet }}>
      <Box sx={{ px: 2, height: 64, display: 'flex', alignItems: 'center', borderBottom: `1px solid ${palette.contour}` }}>
        <Logo />
      </Box>

      <Box component="nav" aria-label="Main" sx={{ flex: 1, overflowY: 'auto', px: 1.5, py: 2 }}>
        <Typography sx={{ px: 1, pb: 1, fontSize: '0.75rem', fontWeight: 500, color: palette.lichen }}>Workspace</Typography>
        {NAV.map((item) => {
          const current = isCurrent(item.to, pathname);
          const Icon = item.icon;
          return (
            <Box
              key={item.to}
              component={NavLink}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              aria-current={current ? 'page' : undefined}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 1,
                height: 36,
                mb: 0.25,
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '0.875rem',
                fontWeight: current ? 500 : 400,
                color: current ? palette.ink : palette.moss,
                bgcolor: current ? palette.hover : 'transparent',
                '&:hover': { bgcolor: palette.hover, color: palette.ink },
                '&:focus-visible': { outline: `2px solid ${palette.blaze}`, outlineOffset: 1 },
              }}
            >
              <Icon sx={{ fontSize: 19 }} />
              <Box component="span" sx={{ flex: 1 }}>
                {item.label}
              </Box>
              {item.to === '/chat' && (
                <Chip label="AI" size="small" sx={{ height: 20, fontSize: '0.68rem', bgcolor: palette.pine, color: '#FFFFFF' }} />
              )}
            </Box>
          );
        })}
      </Box>

      <Divider />
      <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Avatar src={user?.picture || undefined} sx={{ width: 34, height: 34, fontSize: '0.85rem', bgcolor: palette.hover, color: palette.ink }}>
          {initial}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ fontSize: '0.85rem', fontWeight: 500, lineHeight: 1.3 }} noWrap>
            {name}
          </Typography>
          {user?.email && (
            <Typography sx={{ fontSize: '0.75rem', color: palette.lichen, lineHeight: 1.3 }} noWrap>
              {user.email}
            </Typography>
          )}
        </Box>
        <Tooltip title="Sign out" arrow>
          <IconButton size="small" onClick={() => logout()} aria-label="Sign out">
            <LogoutOutlined sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

/** Permanent sidebar on wide screens, slide-in drawer on narrow ones. */
export const AppSidebar: React.FC<{ mobileOpen: boolean; onClose: () => void }> = ({ mobileOpen, onClose }) => (
  <>
    <Box
      component="aside"
      sx={{
        display: { xs: 'none', lg: 'block' },
        position: 'fixed',
        inset: '0 auto 0 0',
        width: SIDEBAR_WIDTH,
        borderRight: `1px solid ${palette.contour}`,
        zIndex: 20,
      }}
    >
      <SidebarContent />
    </Box>
    <Drawer
      open={mobileOpen}
      onClose={onClose}
      sx={{ display: { lg: 'none' } }}
      PaperProps={{ sx: { width: SIDEBAR_WIDTH, borderRadius: 0, border: 0, boxShadow: 'none' } }}
    >
      <SidebarContent onNavigate={onClose} />
    </Drawer>
  </>
);

/** Sticky header: page title and description, the Ask AI shortcut, and the account menu. */
export const AppHeader: React.FC<{ onOpenMenu: () => void }> = ({ onOpenMenu }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const page = NAV.find((n) => isCurrent(n.to, pathname)) || NAV[0];
  const initial = (user?.name || user?.email || 'C').trim().charAt(0).toUpperCase();
  const firstName = (user?.name || '').split(' ')[0];

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        height: 64,
        px: { xs: 2, sm: 3 },
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        bgcolor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(8px)',
        borderBottom: `1px solid ${palette.contour}`,
      }}
    >
      <IconButton onClick={onOpenMenu} aria-label="Open navigation" sx={{ display: { lg: 'none' }, ml: -1 }}>
        <MenuRounded />
      </IconButton>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography component="h1" sx={{ fontSize: '1.05rem', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.3 }} noWrap>
          {page.to === '/' && firstName ? `Welcome back, ${firstName}` : page.title}
        </Typography>
        <Typography sx={{ fontSize: '0.8rem', color: palette.lichen, display: { xs: 'none', sm: 'block' } }} noWrap>
          {page.description}
        </Typography>
      </Box>

      {page.to !== '/chat' && (
        <Button
          variant="contained"
          size="small"
          startIcon={<AutoAwesomeOutlined sx={{ fontSize: 18 }} />}
          onClick={() => navigate('/chat')}
          sx={{ flexShrink: 0 }}
        >
          Ask AI
        </Button>
      )}

      <IconButton onClick={(e) => setAnchor(e.currentTarget)} aria-label="Account" aria-haspopup="menu" sx={{ p: 0.5 }}>
        <Avatar src={user?.picture || undefined} sx={{ width: 32, height: 32, fontSize: '0.85rem', bgcolor: palette.hover, color: palette.ink }}>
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
          <Typography sx={{ fontWeight: 500, fontSize: '0.875rem' }} noWrap>
            {user?.name || 'Signed in'}
          </Typography>
          {user?.email && (
            <Typography sx={{ color: palette.lichen, fontSize: '0.8rem' }} noWrap>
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
          sx={{ fontSize: '0.875rem' }}
        >
          Sign out
        </MenuItem>
      </Menu>
    </Box>
  );
};
