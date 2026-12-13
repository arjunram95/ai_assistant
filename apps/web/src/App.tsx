import { useMemo, useState } from 'react'
import {
  Container,
  CssBaseline,
  Stack,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import WbSunnyOutlined from '@mui/icons-material/WbSunnyOutlined'
import DarkModeOutlined from '@mui/icons-material/DarkModeOutlined'
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import { retroTheme } from '@/theme/retro'
import { Playground } from '@/playground/Playground'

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
            <Typography variant="wordmark" component="span">
              Fieldnotes
            </Typography>
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ display: { xs: 'none', sm: 'block' } }}
            >
              / Theme playground
            </Typography>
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
        <Playground />
      </Container>
    </ThemeProvider>
  )
}
