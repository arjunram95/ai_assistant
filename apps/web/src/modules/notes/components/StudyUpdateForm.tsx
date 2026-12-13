import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined'
import { Alert, Button, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'

import { RequestError } from '../api/notes.api'
import { useDraft } from '../api/notes.mutations'
import { NoteReview } from './NoteReview'

type Props = { leetcodeId?: number; topic?: { id: number; title: string }; onClose?: () => void }

function heading(leetcodeId?: number, title?: string) {
  if (leetcodeId) return 'LeetCode #' + leetcodeId

  return title ?? 'Study notebook'
}

export function StudyUpdateForm({ leetcodeId, topic, onClose }: Props) {
  const [text, setText] = useState('')
  const [number, setNumber] = useState('')
  const draft = useDraft()
  const problem = leetcodeId ?? (number ? Number(number) : undefined)

  function generate() {
    draft.mutate({ update: text, leetcodeId: problem, noteId: topic?.id })
  }

  if (draft.data) return <NoteReview preview={draft.data} back={draft.reset} onSaved={onClose} />

  return (
    <Stack spacing={3}>
      <Typography variant="overline" color="text.secondary">
        {heading(leetcodeId, topic?.title)}
      </Typography>
      <Typography variant="h1">What did you learn?</Typography>
      <Typography>
        Describe one topic or LeetCode problem. Review where it belongs and edit the note before
        saving.
      </Typography>
      <TextField
        multiline
        minRows={6}
        label="Study update"
        disabled={draft.isPending}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="I learned that virtual nodes give one server multiple positions on a consistent hashing ring."
      />
      <ProblemNumber
        fixed={Boolean(leetcodeId || topic)}
        number={number}
        setNumber={setNumber}
        pending={draft.isPending}
        error={draft.error}
      />
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        {onClose && (
          <Button onClick={onClose} disabled={draft.isPending}>
            Cancel
          </Button>
        )}
        <Button
          variant="contained"
          startIcon={<AutoAwesomeOutlined />}
          disabled={!text.trim() || draft.isPending}
          onClick={generate}
        >
          {draft.isPending ? 'Drafting…' : 'Draft note'}
        </Button>
      </Stack>
    </Stack>
  )
}

function ProblemNumber({
  fixed,
  number,
  setNumber,
  pending,
  error,
}: {
  fixed: boolean
  number: string
  setNumber: (value: string) => void
  pending: boolean
  error: Error | null
}) {
  const needsId = error instanceof RequestError && error.status === 422

  return (
    <>
      {!fixed && (
        <TextField
          label="LeetCode number (optional)"
          type="number"
          disabled={pending}
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          helperText={
            needsId
              ? 'No confident match. Add the problem number or clarify your description.'
              : 'Leave blank for automatic topic or problem lookup.'
          }
        />
      )}
      {error && (!needsId || fixed) && <Alert severity="error">{error.message}</Alert>}
    </>
  )
}
