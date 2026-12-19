// MUI theme — neutral zinc palette in the shadcn style: white cards, thin borders, black primary actions.
import { createTheme, alpha } from '@mui/material/styles';

/**
 * Named base palette. Every colour in the app comes from here. The key names are kept
 * from the previous theme so every screen picks up the new values without a rewrite.
 */
export const palette = {
  paper: '#FAFAFA', // app background (zinc-50)
  sheet: '#FFFFFF', // cards, inputs, sidebar
  pine: '#18181B', // primary actions (zinc-900)
  pineDeep: '#27272A', // primary hover (zinc-800)
  ink: '#09090B', // body text (zinc-950)
  moss: '#52525B', // secondary text (zinc-600)
  lichen: '#71717A', // captions (zinc-500)
  contour: '#E4E4E7', // borders (zinc-200)
  contourStrong: '#D4D4D8', // input borders (zinc-300)
  blaze: '#2563EB', // accent: focus rings, selection, AI answers (blue-600)
  lake: '#2563EB', // links
  surfaceCode: '#FAFAFA', // background behind code
  hover: '#F4F4F5', // hover and selected rows (zinc-100)
  success: '#16A34A',
  warning: '#D97706',
  error: '#DC2626',
};

/** Semantic tokens the components use. */
export const brand = {
  bg: palette.paper,
  surface: palette.sheet,
  surfaceElevated: '#FAFAFA',
  surfaceMuted: palette.hover,
  border: palette.contour,
  borderStrong: palette.contourStrong,

  primary: palette.pine,
  primaryHover: palette.pineDeep,
  secondary: palette.lake,
  accent: palette.blaze,

  success: palette.success,
  warning: palette.warning,
  error: palette.error,

  text: palette.ink,
  textMuted: palette.moss,
  textSubtle: palette.lichen,
};

/** Kept for components that paint a "brand" fill; it is a flat primary, not a gradient. */
export const brandGradient = palette.pine;

export const fonts = {
  display: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
  body: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
  mono: '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
};

const cardShadow = '0 1px 2px rgba(9, 9, 11, 0.05)';
const heading = { fontFamily: fonts.display, fontWeight: 600, letterSpacing: '-0.02em', color: palette.ink };

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: palette.pine, dark: palette.pineDeep, contrastText: '#FFFFFF' },
    secondary: { main: palette.lake, contrastText: '#FFFFFF' },
    warning: { main: palette.warning },
    error: { main: palette.error },
    success: { main: palette.success },
    info: { main: palette.lake },
    background: { default: palette.paper, paper: palette.sheet },
    text: { primary: palette.ink, secondary: palette.moss },
    divider: palette.contour,
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: fonts.body,
    fontSize: 14,
    h1: { ...heading, fontSize: '2rem', lineHeight: 1.15 },
    h2: { ...heading, fontSize: '1.6rem', lineHeight: 1.2 },
    h3: { ...heading, fontSize: '1.35rem', lineHeight: 1.25 },
    h4: { ...heading, fontSize: '1.2rem', lineHeight: 1.3 },
    h5: { ...heading, fontSize: '1.1rem', lineHeight: 1.3 },
    h6: { ...heading, fontSize: '1rem', lineHeight: 1.35 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    body1: { lineHeight: 1.6 },
    body2: { lineHeight: 1.5 },
    button: { fontWeight: 500, textTransform: 'none', letterSpacing: 0 },
    overline: { textTransform: 'none', letterSpacing: 0, fontWeight: 600, fontSize: '0.75rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: palette.paper, color: palette.ink },
        '::selection': { backgroundColor: alpha(palette.blaze, 0.2) },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: palette.sheet,
          backgroundImage: 'none',
          borderRadius: 12,
          border: `1px solid ${palette.contour}`,
          boxShadow: cardShadow,
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: { root: { backgroundColor: palette.sheet, borderBottom: `1px solid ${palette.contour}` } },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 8,
          paddingInline: 16,
          minHeight: 38,
          fontSize: '0.875rem',
          transition: 'background-color 120ms ease, border-color 120ms ease, color 120ms ease',
          '&:focus-visible': { outline: `2px solid ${palette.blaze}`, outlineOffset: 2 },
        },
        sizeSmall: { minHeight: 32, paddingInline: 12, fontSize: '0.8125rem' },
        sizeLarge: { minHeight: 44, paddingInline: 20 },
        containedPrimary: {
          backgroundColor: palette.pine,
          color: '#FFFFFF',
          '&:hover': { backgroundColor: palette.pineDeep },
          '&.Mui-disabled': { backgroundColor: alpha(palette.pine, 0.12), color: alpha(palette.ink, 0.4) },
        },
        outlined: {
          borderColor: palette.contour,
          color: palette.ink,
          backgroundColor: palette.sheet,
          boxShadow: cardShadow,
          '&:hover': { borderColor: palette.contourStrong, backgroundColor: palette.hover },
        },
        outlinedPrimary: {
          borderColor: palette.contour,
          color: palette.ink,
          '&:hover': { borderColor: palette.contourStrong, backgroundColor: palette.hover },
        },
        text: {
          color: palette.ink,
          '&:hover': { backgroundColor: palette.hover },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: palette.moss,
          borderRadius: 8,
          '&:hover': { color: palette.ink, backgroundColor: palette.hover },
          '&:focus-visible': { outline: `2px solid ${palette.blaze}`, outlineOffset: 1 },
        },
      },
    },
    MuiTextField: { defaultProps: { variant: 'outlined', size: 'small' } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: palette.sheet,
          color: palette.ink,
          fontSize: '0.875rem',
          '& fieldset': { borderColor: palette.contour },
          '&:hover fieldset': { borderColor: palette.contourStrong },
          '&.Mui-focused fieldset': { borderColor: palette.ink, borderWidth: '1px' },
          '&.Mui-focused': { boxShadow: `0 0 0 3px ${alpha(palette.ink, 0.08)}` },
        },
        input: { '&::placeholder': { color: palette.lichen, opacity: 1 } },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { color: palette.moss, '&.Mui-focused': { color: palette.ink } } },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 999, fontWeight: 500, fontSize: '0.75rem' },
        filled: { backgroundColor: palette.hover, color: palette.ink },
        outlined: { borderColor: palette.contour, color: palette.ink },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: palette.ink, color: '#FFFFFF', fontSize: 12, padding: '6px 10px', borderRadius: 6 },
        arrow: { color: palette.ink },
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: palette.sheet,
          border: `1px solid ${palette.contour}`,
          borderRadius: 12,
          overflow: 'hidden',
          boxShadow: cardShadow,
          '&:before': { display: 'none' },
          '&.Mui-expanded': { margin: 0 },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: { root: { minHeight: 56, paddingInline: 18 }, content: { margin: '14px 0' } },
    },
    MuiAccordionDetails: {
      styleOverrides: { root: { padding: '6px 18px 18px', borderTop: `1px solid ${palette.contour}` } },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 8, border: '1px solid', alignItems: 'flex-start', fontSize: '0.875rem' },
        standardError: { backgroundColor: '#FEF2F2', color: '#991B1B', borderColor: '#FECACA' },
        standardSuccess: { backgroundColor: '#F0FDF4', color: '#166534', borderColor: '#BBF7D0' },
        standardWarning: { backgroundColor: '#FFFBEB', color: '#92400E', borderColor: '#FDE68A' },
        standardInfo: { backgroundColor: '#EFF6FF', color: '#1E40AF', borderColor: '#BFDBFE' },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: palette.contour } } },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '&:hover': { backgroundColor: palette.hover },
          '&.Mui-selected': { backgroundColor: palette.hover, color: palette.ink },
          '&.Mui-selected:hover': { backgroundColor: palette.hover },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, backgroundColor: palette.hover },
        bar: { backgroundColor: palette.pine, borderRadius: 999 },
      },
    },
    MuiMenu: {
      styleOverrides: { paper: { border: `1px solid ${palette.contour}`, boxShadow: '0 8px 24px rgba(9, 9, 11, 0.08)' } },
    },
  },
});
