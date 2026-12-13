import { Box, Stack, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'

import { BookCat } from '@/components/BookCat'

export function Palette() {
  const { retro, palette } = useTheme()

  return (
    <Stack spacing={2} sx={{ alignItems: 'center' }}>
      <BookCat />
      <Typography variant="h2">Retro {palette.mode === 'light' ? 'Light' : 'Dark'}</Typography>
      <Stack direction="row" spacing={1}>
        {(['page', 'paper', 'ink', 'accent', 'green', 'gold'] as const).map((name) => (
          <Box
            key={name}
            title={`${name} · ${retro[name]}`}
            sx={(theme) => ({
              backgroundColor: retro[name],
              width: theme.spacing(4),
              height: theme.spacing(4),
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
            })}
          />
        ))}
      </Stack>
    </Stack>
  )
}
