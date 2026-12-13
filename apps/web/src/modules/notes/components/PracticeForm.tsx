import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined'
import { Alert, Button, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'

import { RequestError } from '../api/notes.api'
import { useDraft } from '../api/notes.mutations'
import { NoteReview } from './NoteReview'

type Props = { id?: number; onClose?: () => void }

export function PracticeForm({ id, onClose }: Props) {
  const [text, setText] = useState('')
  const [number, setNumber] = useState('')
  const draft = useDraft()
  const problem = id ?? (number ? Number(number) : undefined)

  function generate() {
    draft.mutate({ update: text.trim(), leetcodeId: problem })
  }

  if (draft.data) return <NoteReview preview={draft.data} back={draft.reset} onSaved={onClose} />

  return (
    <Stack spacing={3}>
      <Typography variant="overline" color="text.secondary">
        DSA / LeetCode {id && '#' + id}
      </Typography>
      <Typography variant="h1">What did you practise?</Typography>
      <Typography>
        Tell me what you tried, where you got stuck, or what finally clicked. You’ll review the note
        before saving.
      </Typography>
      <TextField
        multiline
        minRows={6}
        label="Study update"
        disabled={draft.isPending}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="I solved Reverse Linked List using a loop. I kept losing the next node until I saved it before reversing each link."
      />
      <ProblemNumber
        id={id}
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
  id,
  number,
  setNumber,
  pending,
  error,
}: {
  id?: number
  number: string
  setNumber: (value: string) => void
  pending: boolean
  error: Error | null
}) {
  const needsId = error instanceof RequestError && error.status === 422

  return (
    <>
      {!id && (
        <TextField
          label="LeetCode number (optional)"
          type="number"
          disabled={pending}
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          helperText={
            needsId
              ? 'No confident match. Add the problem number or clarify your description.'
              : 'Leave blank to identify the problem automatically.'
          }
        />
      )}
      {error && (!needsId || id) && <Alert severity="error">{error.message}</Alert>}
    </>
  )
}
