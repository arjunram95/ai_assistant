import '@fontsource/pixelify-sans/latin-700.css'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-600.css'

import { createTheme, type ThemeOptions } from '@mui/material/styles'

const tokens = {
  light: {
    page: '#f6eedf',
    paper: '#fffaf0',
    ink: '#30241f',
    muted: '#69554a',
    accent: '#b43423',
    onAccent: '#fffaf0',
    tint: '#fbe5d8',
    rule: '#574234',
    green: '#376448',
    gold: '#f7bf57',
    shadow: '#38261e',
    dots: '#deceba',
  },
  dark: {
    page: '#111422',
    paper: '#1d2334',
    ink: '#fff0d3',
    muted: '#c3bbaf',
    accent: '#ffb851',
    onAccent: '#251b16',
    tint: '#39303a',
    rule: '#9e9389',
    green: '#9dd4ac',
    gold: '#ffc065',
    shadow: '#060811',
    dots: '#2c3142',
  },
}

declare module '@mui/material/styles' {
  interface TypographyVariants {
    wordmark: React.CSSProperties
  }

  interface TypographyVariantsOptions {
    wordmark?: React.CSSProperties
  }

  interface Theme {
    retro: typeof tokens.light
  }

  interface ThemeOptions {
    retro?: typeof tokens.light
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    wordmark: true
  }
}

const heading = { fontWeight: 600 }

export function retroTheme(mode: keyof typeof tokens) {
  const t = tokens[mode]

  return createTheme({
    retro: t,
    palette: {
      mode,
      background: { default: t.page, paper: t.paper },
      text: { primary: t.ink, secondary: t.muted },
      primary: { main: t.accent, contrastText: t.onAccent },
      success: { main: t.green },
      divider: t.rule,
    },
    shape: { borderRadius: 4 },
    typography: {
      fontFamily: '"IBM Plex Sans", sans-serif',
      wordmark: {
        fontFamily: '"Pixelify Sans", monospace',
        fontWeight: 700,
        fontSize: '2rem',
        lineHeight: 1.2,
      },
      h1: { ...heading, fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', lineHeight: 1.2 },
      h2: { ...heading, fontSize: '1.35rem' },
      h3: { ...heading, fontSize: '2rem' },
      subtitle1: { fontWeight: 600, fontSize: '1.1rem' },
      body1: { lineHeight: 1.65 },
      button: { textTransform: 'none', fontWeight: 600, fontSize: '1rem' },
      overline: {
        fontFamily: 'monospace',
        fontWeight: 700,
        letterSpacing: '0.1em',
        fontSize: '0.8rem',
      },
    },
    components: componentStyles(t),
  })
}

function componentStyles(t: typeof tokens.light): ThemeOptions['components'] {
  const border = `1px solid ${t.rule}`
  const shadow = `3px 3px 0 ${t.shadow}`

  return {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage: `radial-gradient(${t.dots} 1px, transparent 1px)`,
          backgroundSize: '16px 16px',
        },
        ':focus-visible': { outline: `2px solid ${t.accent}`, outlineOffset: 3 },
      },
    },
    MuiPaper: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { outlined: { border, boxShadow: shadow } },
    },
    MuiButton: {
      styleOverrides: {
        root: { paddingInline: 18 },
        contained: {
          border,
          boxShadow: shadow,
          '&:hover': { boxShadow: shadow },
          '&:active': { boxShadow: 'none', transform: 'translate(2px,2px)' },
        },
      },
    },
    MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: t.rule } } },
    MuiTab: { styleOverrides: { root: { minWidth: 0, paddingInline: 12 } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderColor: t.rule,
          gap: 6,
          padding: '6px 12px',
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: t.ink, color: t.paper },
        },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 4, fontWeight: 600 } } },
  }
}
