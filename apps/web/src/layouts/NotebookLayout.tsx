import EditOutlined from '@mui/icons-material/EditOutlined'
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { Link, Outlet, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { BookCat } from '@/components/BookCat'
import {
  useCategories,
  useNotebooks,
  useProblemNotes,
  useTopics,
} from '@/modules/notes/api/notes.queries'

function Directory({ search }: { search: string }) {
  const books = useNotebooks()
  const topics = useTopics()
  const query = search.toLowerCase().trim()

  if (books.error || topics.error) {
    return <Alert severity="warning">Unable to load notebooks.</Alert>
  }
  if (!books.data || !topics.data) return <LinearProgress />

  return (
    <Box
      component="nav"
      aria-label="Saved notes"
      sx={{
        maxHeight: { xs: '25vh', md: '45vh' },
        overflowY: 'auto',
        '& summary': { cursor: 'pointer' },
        '& a': {
          display: 'block',
          p: 1,
          pl: 2,
          color: 'text.primary',
          textDecoration: 'none',
          borderRadius: 1,
        },
        '& a:hover, & a.active': { bgcolor: 'action.selected', color: 'primary.main' },
      }}
    >
      <Problems query={query} />
      {books.data
        .filter((book) => book.slug !== 'leetcode')
        .map((book) => {
          const items = topics.data.filter(
            (n) => n.notebookSlug === book.slug && n.title.toLowerCase().includes(query),
          )

          if (query && !items.length) return null

          return (
            <Box component="details" key={book.slug} open={items.length > 0} sx={{ mb: 1 }}>
              <Typography component="summary" variant="subtitle1">
                {book.name}
              </Typography>
              {items.length === 0 && (
                <Typography color="text.secondary" variant="body2">
                  No notes yet.
                </Typography>
              )}
              {items.map((item) => (
                <Link key={item.id} to="/topics/$noteId" params={{ noteId: String(item.id) }}>
                  {item.title}
                </Link>
              ))}
            </Box>
          )
        })}
    </Box>
  )
}

function Problems({ query }: { query: string }) {
  const notes = useProblemNotes()
  const categories = useCategories()

  if (notes.error || categories.error) {
    return <Alert severity="warning">Unable to load problems.</Alert>
  }
  if (!notes.data || !categories.data) return <LinearProgress />

  const items = notes.data.filter((n) => `${n.leetcodeId} ${n.title}`.toLowerCase().includes(query))

  if (query && !items.length) return null

  return (
    <Box component="details" open={items.length > 0} sx={{ mb: 1 }}>
      <Typography component="summary" variant="subtitle1">
        LeetCode
      </Typography>
      {!items.length && (
        <Typography color="text.secondary" variant="body2">
          No problems yet.
        </Typography>
      )}
      {categories.data.map((category) => {
        const group = items.filter((n) => n.category === category.slug)

        if (!group.length) return null

        return (
          <Box component="details" key={category.slug} open sx={{ pl: 1 }}>
            <Typography component="summary">{category.name}</Typography>
            {group.map((n) => (
              <Link
                key={n.leetcodeId}
                to="/notes/$leetcodeId"
                params={{ leetcodeId: String(n.leetcodeId) }}
              >
                #{n.leetcodeId} · {n.title}
              </Link>
            ))}
          </Box>
        )
      })}
    </Box>
  )
}

export function NotebookLayout() {
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  return (
    <Box
      component="main"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'minmax(0,1fr) minmax(0,2.6fr)' },
        gap: 3,
        alignItems: 'start',
      }}
    >
      <Stack component={Paper} spacing={2} sx={{ p: 2.5 }}>
        <Button
          variant="contained"
          startIcon={<EditOutlined />}
          onClick={() => navigate({ to: '/' })}
        >
          Study update
        </Button>
        <TextField
          type="search"
          label="Search notes"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Typography variant="overline">Notebooks</Typography>
        <Directory key={search} search={search} />
        <Box sx={{ alignSelf: 'center', pt: 3, display: { xs: 'none', md: 'block' } }}>
          <BookCat />
        </Box>
      </Stack>
      <Paper sx={{ p: { xs: 2.5, md: 4 }, overflowWrap: 'anywhere' }}>
        <Outlet />
      </Paper>
    </Box>
  )
}
