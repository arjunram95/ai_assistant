import { Stack, Typography } from '@mui/material'

import type { Attempt } from '../api/notes.types'

export function AttemptSummary({ attempt }: { attempt: Attempt }) {
  const meta = [
    attempt.outcome,
    attempt.assistance === 'none' ? 'independent' : attempt.assistance,
    attempt.durationMinutes !== null && `${attempt.durationMinutes} min`,
    attempt.attemptedAt && new Date(attempt.attemptedAt).toLocaleDateString(),
  ]

  return (
    <Stack spacing={0.5}>
      <Typography variant="subtitle1">{meta.filter(Boolean).join(' · ')}</Typography>
      {attempt.observations && <Typography>{attempt.observations}</Typography>}
    </Stack>
  )
}
