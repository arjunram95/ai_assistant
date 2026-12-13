import { Alert, Button, LinearProgress, Stack, Typography } from '@mui/material'
import { useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useTopic } from '../api/notes.queries'
import { Markdown } from './Markdown'
import { StudyUpdateForm } from './StudyUpdateForm'

export function TopicPage() {
  const { noteId } = useParams({ from: '/notebook/topics/$noteId' })

  return <TopicView key={noteId} id={Number(noteId)} />
}

function TopicView({ id }: { id: number }) {
  const [writing, setWriting] = useState(false)
  const { data, error, isLoading } = useTopic(id)

  if (isLoading) return <LinearProgress />
  if (!data) return <Alert severity="warning">{error?.message ?? 'Invalid topic'}</Alert>
  if (writing) return <StudyUpdateForm topic={data} onClose={() => setWriting(false)} />

  return (
    <Stack spacing={2}>
      <Typography variant="overline">{data.notebookSlug.replaceAll('_', ' ')}</Typography>
      <Typography variant="h1">{data.title}</Typography>
      <Button sx={{ alignSelf: 'flex-start' }} onClick={() => setWriting(true)}>
        Add what you learned
      </Button>
      <Markdown text={data.content} />
    </Stack>
  )
}
