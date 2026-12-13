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
import type { Preview, SaveResult } from '../api/notes.types'
import { AttemptSummary } from './AttemptSummary'
import { Markdown } from './Markdown'

type Props = { preview: Preview; back: () => void; onSaved?: () => void }

export function NoteReview({ preview, back, onSaved }: Props) {
  const { draft } = preview
  const [content, setContent] = useState(draft.content)
  const [edit, setEdit] = useState(false)
  const [record, setRecord] = useState(true)
  const finish = useFinishReview(onSaved)
  const save = useSaveNote()

  function approve() {
    const edited = editPreview(preview, content, record)

    save.mutate(edited, { onSuccess: finish })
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

function editPreview(preview: Preview, content: string, record: boolean): Preview {
  if ('notebookSlug' in preview) return { ...preview, draft: { ...preview.draft, content } }

  const attempt = record ? preview.draft.attempt : null

  return { ...preview, draft: { ...preview.draft, content, attempt } }
}

function ReviewHeading({ preview }: { preview: Preview }) {
  const destination =
    'notebookSlug' in preview
      ? preview.notebookSlug.replaceAll('_', ' ')
      : 'LeetCode #' + preview.leetcodeId

  return (
    <>
      <Typography variant="overline">
        {preview.previous === undefined ? 'Create' : 'Update'} note · {destination}
      </Typography>
      <Typography variant="h1">{preview.draft.title}</Typography>
      {'leetcodeId' in preview && (
        <Typography>
          {preview.draft.category.replaceAll('_', ' ')} · {preview.draft.difficulty}
        </Typography>
      )}
    </>
  )
}

function useFinishReview(onSaved?: () => void) {
  const navigate = useNavigate()

  return (result: SaveResult) => {
    onSaved?.()
    if ('noteId' in result) {
      void navigate({ to: '/topics/$noteId', params: { noteId: String(result.noteId) } })
    } else {
      void navigate({ to: '/notes/$leetcodeId', params: { leetcodeId: String(result.leetcodeId) } })
    }
  }
}
