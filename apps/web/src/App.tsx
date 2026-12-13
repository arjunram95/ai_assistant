import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined'
import WbSunnyOutlined from '@mui/icons-material/WbSunnyOutlined'
import {
  Container,
  CssBaseline,
  Stack,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Link, Outlet } from '@tanstack/react-router'
import { useMemo, useState } from 'react'

import { retroTheme } from '@/theme/retro'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: false } },
})

type Mode = 'light' | 'dark'

const preference = 'fieldnotes.theme'

function initialMode(): Mode {
  const saved = localStorage.getItem(preference)

  if (saved === 'dark' || saved === 'light') return saved

  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function App() {
  const [mode, setMode] = useState(initialMode)
  const theme = useMemo(() => retroTheme(mode), [mode])

  function selectMode(next: Mode | null) {
    if (!next) return
    setMode(next)
    localStorage.setItem(preference, next)
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 5 } }}>
        <Stack
          component="header"
          direction="row"
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            mb: 4,
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <AutoStoriesOutlined fontSize="large" color="primary" />
            <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
              <Typography variant="wordmark" component="span">
                Fieldnotes
              </Typography>
            </Link>
            <Link to="/playground" style={{ color: 'inherit' }}>
              <Typography variant="overline" color="text.secondary">
                Playground
              </Typography>
            </Link>
          </Stack>
          <ToggleButtonGroup
            exclusive
            value={mode}
            aria-label="Retro theme"
            onChange={(_, next) => selectMode(next)}
            sx={{ bgcolor: 'background.paper' }}
          >
            <ToggleButton value="light">
              <WbSunnyOutlined fontSize="small" /> Light
            </ToggleButton>
            <ToggleButton value="dark">
              <DarkModeOutlined fontSize="small" /> Dark
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>
        <QueryClientProvider client={queryClient}>
          <Outlet />
        </QueryClientProvider>
      </Container>
    </ThemeProvider>
  )
}
