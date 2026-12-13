import {
  Alert,
  Button,
  Chip,
  Divider,
  LinearProgress,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import { useParams } from '@tanstack/react-router'
import { useState } from 'react'

import type { Attempt } from '../api/notes.api'
import { useNote } from '../api/notes.queries'
import { Markdown } from './Markdown'
import { Practice } from './Practice'
import { Session } from './Session'

function History({ sessions }: { sessions: Attempt[] }) {
  if (!sessions.length) return <Typography>No attempts recorded yet.</Typography>

  return (
    <Stack spacing={2} divider={<Divider />}>
      {sessions.map((attempt, i) => (
        <Session key={i} attempt={attempt} />
      ))}
    </Stack>
  )
}

export function NotePage() {
  const { leetcodeId } = useParams({ from: '/notebook/notes/$leetcodeId' })

  return <Note key={leetcodeId} id={Number(leetcodeId)} />
}

function Note({ id }: { id: number }) {
  const [tab, setTab] = useState(0)
  const [writing, setWriting] = useState(false)
  const { data, error, isLoading } = useNote(id)

  if (isLoading) return <LinearProgress />
  if (!data) return <Alert severity="warning">{error?.message ?? 'Invalid LeetCode number'}</Alert>
  if (writing) return <Practice id={id} onClose={() => setWriting(false)} />

  return (
    <Stack spacing={2}>
      <Typography variant="overline">LeetCode / #{id}</Typography>
      <Typography variant="h1">{data.note.title}</Typography>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}
      >
        <Chip label={data.problem.difficulty} variant="outlined" />
        <Button onClick={() => setWriting(true)}>Log another session</Button>
      </Stack>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} aria-label="Problem history">
        <Tab label="Notes" />
        <Tab label={`Attempts (${data.attempts.length})`} />
      </Tabs>
      {tab === 0 ? <Markdown text={data.note.content} /> : <History sessions={data.attempts} />}
    </Stack>
  )
}
