// MUI theme — "field guide" palette: survey paper, pine, ink, contour lines and one trail-blaze yellow.
import { createTheme, alpha } from '@mui/material/styles';

/** Named base palette. Every colour in the app comes from here. */
export const palette = {
  paper: '#EEF2EE', // page background: cool survey paper
  sheet: '#FFFFFF', // panels and inputs
  pine: '#1D4A37', // primary actions and brand
  pineDeep: '#163A2B',
  ink: '#15221B', // body text
  moss: '#56665D', // secondary text
  lichen: '#6B7A71', // captions and quiet text
  contour: '#CBD5CE', // borders and dividers
  contourStrong: '#A9B7AE',
  blaze: '#F2B705', // trail-blaze marker: current place and selection, always with ink text
  lake: '#2B5C85', // links and information
  surfaceCode: '#F6F8F6', // background behind code
  success: '#2E7A4C',
  warning: '#9A6700',
  error: '#B42318',
};

/**
 * Semantic tokens the components use. Names are kept from the earlier theme so every
 * screen picks up the new palette without each one being rewritten by hand.
 */
export const brand = {
  bg: palette.paper,
  surface: palette.sheet,
  surfaceElevated: '#F7F9F7',
  surfaceMuted: '#F3F6F3',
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

/** Kept for components that paint a "brand" fill; it is a flat pine, not a gradient. */
export const brandGradient = palette.pine;

export const fonts = {
  display: '"Zilla Slab", "Rockwell", Georgia, serif',
  body: '"Atkinson Hyperlegible", "Segoe UI", system-ui, -apple-system, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
};

const heading = { fontFamily: fonts.display, fontWeight: 700, letterSpacing: '-0.005em', color: palette.ink };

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
    fontSize: 15,
    h1: { ...heading, fontSize: '2.6rem', lineHeight: 1.1 },
    h2: { ...heading, fontSize: '2.1rem', lineHeight: 1.15 },
    h3: { ...heading, fontSize: '1.75rem', lineHeight: 1.2 },
    h4: { ...heading, fontSize: '1.5rem', lineHeight: 1.25 },
    h5: { ...heading, fontSize: '1.25rem', lineHeight: 1.3 },
    h6: { ...heading, fontSize: '1.1rem', lineHeight: 1.3 },
    subtitle1: { fontWeight: 700 },
    subtitle2: { fontWeight: 700 },
    body1: { lineHeight: 1.6 },
    body2: { lineHeight: 1.55 },
    button: { fontWeight: 700, textTransform: 'none', letterSpacing: 0 },
    overline: { textTransform: 'none', letterSpacing: 0, fontWeight: 700, fontSize: '0.8rem' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: palette.paper, color: palette.ink },
        '::selection': { backgroundColor: alpha(palette.blaze, 0.45), color: palette.ink },
        ':focus-visible': { outline: `3px solid ${palette.blaze}`, outlineOffset: 2 },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: palette.sheet,
          backgroundImage: 'none',
          borderRadius: 10,
          border: `1px solid ${palette.contour}`,
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: {
        root: { backgroundColor: palette.sheet, borderBottom: `1px solid ${palette.contour}`, color: palette.ink },
      },
    },
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 8,
          paddingInline: 16,
          minHeight: 40,
          transition: 'background-color 120ms ease, border-color 120ms ease, color 120ms ease',
          '&:focus-visible': { outline: `3px solid ${palette.blaze}`, outlineOffset: 2 },
        },
        sizeSmall: { minHeight: 34, paddingInline: 12 },
        containedPrimary: {
          backgroundColor: palette.pine,
          color: '#FFFFFF',
          '&:hover': { backgroundColor: palette.pineDeep },
          '&.Mui-disabled': { backgroundColor: alpha(palette.pine, 0.18), color: alpha(palette.ink, 0.45) },
        },
        outlined: {
          borderColor: palette.contourStrong,
          color: palette.ink,
          backgroundColor: palette.sheet,
          '&:hover': { borderColor: palette.ink, backgroundColor: palette.sheet },
        },
        outlinedPrimary: {
          borderColor: palette.contourStrong,
          color: palette.ink,
          '&:hover': { borderColor: palette.pine, backgroundColor: alpha(palette.pine, 0.04) },
        },
        text: {
          color: palette.pine,
          '&:hover': { backgroundColor: alpha(palette.pine, 0.06) },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: palette.moss,
          borderRadius: 8,
          '&:hover': { color: palette.ink, backgroundColor: alpha(palette.ink, 0.05) },
          '&:focus-visible': { outline: `3px solid ${palette.blaze}`, outlineOffset: 1 },
        },
      },
    },
    MuiTextField: { defaultProps: { variant: 'outlined' } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: palette.sheet,
          color: palette.ink,
          '& fieldset': { borderColor: palette.contourStrong },
          '&:hover fieldset': { borderColor: palette.moss },
          '&.Mui-focused fieldset': { borderColor: palette.pine, borderWidth: '2px' },
        },
        input: { '&::placeholder': { color: palette.lichen, opacity: 1 } },
      },
    },
    MuiInputLabel: {
      styleOverrides: { root: { color: palette.moss, '&.Mui-focused': { color: palette.pine } } },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 700, fontSize: '0.78rem' },
        filled: { backgroundColor: '#F3F6F3', color: palette.ink, border: `1px solid ${palette.contour}` },
        outlined: { borderColor: palette.contourStrong, color: palette.ink },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: palette.ink, color: '#FFFFFF', fontSize: 12.5, padding: '6px 10px', borderRadius: 6 },
        arrow: { color: palette.ink },
      },
    },
    MuiAccordion: {
      defaultProps: { disableGutters: true, elevation: 0 },
      styleOverrides: {
        root: {
          backgroundColor: palette.sheet,
          border: `1px solid ${palette.contour}`,
          borderRadius: 10,
          overflow: 'hidden',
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
        root: { borderRadius: 8, border: '1px solid', alignItems: 'flex-start' },
        standardError: { backgroundColor: '#FCEEEC', color: '#7A1A12', borderColor: '#F0C4BE' },
        standardSuccess: { backgroundColor: '#EAF4EE', color: '#1E5434', borderColor: '#BFDCCB' },
        standardWarning: { backgroundColor: '#FDF4DC', color: '#6B4A00', borderColor: '#EED8A0' },
        standardInfo: { backgroundColor: '#EAF1F7', color: '#1E425F', borderColor: '#C3D6E6' },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: palette.contour } } },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          '&.Mui-selected': { backgroundColor: alpha(palette.blaze, 0.22), color: palette.ink },
          '&.Mui-selected:hover': { backgroundColor: alpha(palette.blaze, 0.3) },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 999, backgroundColor: palette.contour },
        bar: { backgroundColor: palette.pine, borderRadius: 999 },
      },
    },
    MuiCircularProgress: { defaultProps: { color: 'primary' } },
    MuiMenu: {
      styleOverrides: { paper: { border: `1px solid ${palette.contour}`, boxShadow: '0 8px 24px rgba(21, 34, 27, 0.12)' } },
    },
  },
});
