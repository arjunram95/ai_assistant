import {
  Alert,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { useSaveNote } from '../api/notes.mutations'
import type { Preview } from '../api/notes.types'
import { AttemptSummary } from './AttemptSummary'
import { Markdown } from './Markdown'

type Props = { preview: Preview; back: () => void; onSaved?: () => void }

export function NoteReview({ preview, back, onSaved }: Props) {
  const { draft, leetcodeId } = preview
  const [content, setContent] = useState(draft.content)
  const [edit, setEdit] = useState(false)
  const [record, setRecord] = useState(true)
  const finish = useFinishReview(leetcodeId, onSaved)
  const save = useSaveNote()

  function approve() {
    const attempt = record ? draft.attempt : null
    const edited = { ...draft, content, attempt }

    save.mutate({ ...preview, draft: edited }, { onSuccess: finish })
  }

  return (
    <Stack spacing={2}>
      <ReviewHeading preview={preview} />
      <Button sx={{ alignSelf: 'flex-start' }} onClick={() => setEdit(!edit)}>
        {edit ? 'Preview' : 'Edit Markdown'}
      </Button>
      {edit ? (
        <TextField
          disabled={save.isPending}
          label="Note"
          multiline
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      ) : (
        <Markdown text={content} />
      )}
      {draft.attempt && (
        <Stack>
          <FormControlLabel
            label="Record this attempt"
            control={
              <Checkbox
                disabled={save.isPending}
                checked={record}
                onChange={(e) => setRecord(e.target.checked)}
              />
            }
          />
          <AttemptSummary attempt={draft.attempt} />
        </Stack>
      )}
      {save.error && <Alert severity="error">{save.error.message}</Alert>}
      <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
        <Button onClick={back} disabled={save.isPending}>
          Back
        </Button>
        <Button variant="contained" disabled={!content.trim() || save.isPending} onClick={approve}>
          {save.isPending ? 'Saving…' : 'Save note'}
        </Button>
      </Stack>
    </Stack>
  )
}

function ReviewHeading({ preview }: { preview: Preview }) {
  const { draft, leetcodeId, previous } = preview

  return (
    <>
      <Typography variant="overline">
        {previous === undefined ? 'Create' : 'Update'} note for #{leetcodeId}
      </Typography>
      <Typography variant="h1">{draft.title}</Typography>
      <Typography>
        {draft.category.replaceAll('_', ' ')} · {draft.difficulty}
      </Typography>
    </>
  )
}

function useFinishReview(leetcodeId: number, onSaved?: () => void) {
  const navigate = useNavigate()

  return () => {
    onSaved?.()
    void navigate({ to: '/notes/$leetcodeId', params: { leetcodeId: String(leetcodeId) } })
  }
}
