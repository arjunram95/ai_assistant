import Add from '@mui/icons-material/Add'
import AutoAwesome from '@mui/icons-material/AutoAwesome'
import {
  Box,
  Button,
  Chip,
  Divider,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import { useState } from 'react'

import { Palette } from './Palette'

function Approach() {
  return (
    <Stack spacing={2}>
      <Typography variant="h2">My approach</Typography>
      <Typography>
        I used three pointers to reverse the links in one pass. Save the next node before changing
        the current link.
      </Typography>
      <Stack
        direction="row"
        spacing={2}
        sx={{ alignItems: 'center', justifyContent: 'center', py: 2 }}
      >
        {['1', '←', '2', '←', '3'].map((value, index) =>
          value === '←' ? (
            <Typography key={index} variant="h3" component="span" color="primary">
              {value}
            </Typography>
          ) : (
            <Paper key={index} sx={{ px: 2.5, py: 1 }}>
              <Typography variant="h2" component="span">
                {value}
              </Typography>
            </Paper>
          ),
        )}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        Time O(n) · Space O(1)
      </Typography>
      <Box sx={(theme) => ({ backgroundColor: theme.retro.tint, p: 2.5, borderRadius: 1 })}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
          <AutoAwesome color="primary" fontSize="small" />
          <Typography variant="subtitle1" component="h2">
            Mentor’s corner
          </Typography>
        </Stack>
        <Typography>Can you explain what happens as the recursion unwinds?</Typography>
      </Box>
    </Stack>
  )
}

function Note({ entries }: { entries: string[] }) {
  const [tab, setTab] = useState(0)

  return (
    <Stack component={Paper} spacing={2.5} sx={{ p: { xs: 2.5, sm: 4 } }}>
      <Typography variant="overline" color="text.secondary">
        DSA / Linked List
      </Typography>
      <Typography variant="h1">Reverse Linked List</Typography>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Typography color="text.secondary">#206</Typography>
        <Chip color="success" variant="outlined" label="Easy" size="small" />
      </Stack>
      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        aria-label="Sample notebook"
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Notes" />
        <Tab label="Attempts (2)" />
      </Tabs>
      {tab === 0 ? (
        <Approach />
      ) : (
        <Stack spacing={2} divider={<Divider />}>
          <Typography>First attempt · Needed a hint to keep track of the next node.</Typography>
          <Typography>Second attempt · Solved independently in 12 minutes.</Typography>
        </Stack>
      )}
      {entries.map((entry, index) => (
        <Typography key={index} sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {entry}
        </Typography>
      ))}
    </Stack>
  )
}

export function Playground() {
  const [text, setText] = useState('')
  const [entries, setEntries] = useState<string[]>([])

  function addEntry() {
    if (!text.trim()) return
    setEntries([...entries, text.trim()])
    setText('')
  }

  return (
    <Box
      component="main"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 2fr) minmax(0, 1fr)' },
        gap: 3,
        alignItems: 'start',
      }}
    >
      <Note entries={entries} />
      <Stack component={Paper} spacing={3} sx={{ p: 3 }}>
        <Palette />
        <Divider />
        <Typography variant="h2">Try an entry</Typography>
        <TextField
          multiline
          minRows={3}
          label="What did you learn?"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Stack
          direction="row"
          spacing={1}
          sx={{ justifyContent: 'space-between', flexWrap: 'wrap', rowGap: 1 }}
        >
          <Button
            onClick={() => {
              setText('')
              setEntries([])
            }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            disabled={!text.trim()}
            onClick={addEntry}
          >
            Add to preview
          </Button>
        </Stack>
        <Typography variant="body2" color="text.secondary">
          Sample notebook · Changes disappear on refresh.
        </Typography>
      </Stack>
    </Box>
  )
}
