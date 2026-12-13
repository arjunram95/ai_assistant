import { Box, Stack, Typography } from '@mui/material'
import { useTheme } from '@mui/material/styles'

function BookCat() {
  const { retro: t } = useTheme()
  return (
    <Box
      component="svg"
      viewBox="0 0 100 46"
      role="img"
      aria-label="A cat asleep on two books"
      shapeRendering="crispEdges"
      sx={{ width: (theme) => theme.spacing(19) }}
    >
      <g fill={t.ink}>
        <path d="M13 36h71v10H13zM21 27h68v10H21z" />
        <path d="M24 27V17h3v-4h5V9h18v3h4V5h4v3h4v3h9V8h4V5h4v10h3v9h-4v4z" />
        <path d="M30 27H16v-3h-4v-8h3v-3h6v4h-4v5h13z" />
      </g>
      <path fill={t.accent} d="M15 38h67v6H15z" />
      <path fill={t.green} d="M23 29h64v6H23z" />
      <path fill={t.paper} d="M25 30h52v4H25zM27 39h53v4H27zM52 18h28v5h-4v3H54v-3h-2z" />
      <path fill={t.gold} d="M26 25v-7h3v-3h5v-4h15v3h7V9h2v2h3v2h12v-2h3V9h1v8h3v2H52v6z" />
      <path
        fill={t.shadow}
        d="M57 18h5v2h-5zM71 18h5v2h-5zM65 21h3v2h-3zM39 11h3v4h-3zM45 11h3v4h-3z"
      />
      <path
        fill={t.muted}
        d="M82 7h6v2h-2v2h2v2h-6v-2h2V9h-2zM91 0h8v2h-2v2h-2v2h4v2h-8V6h2V4h2V2h-4z"
      />
    </Box>
  )
}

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
