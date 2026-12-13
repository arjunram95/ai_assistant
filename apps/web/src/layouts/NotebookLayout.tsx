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
import { useCategories, useNotes } from '@/modules/notes/api/notes.queries'

function Directory({ search }: { search: string }) {
  const notes = useNotes()
  const categories = useCategories()

  if (notes.isError || categories.isError) {
    return <Alert severity="warning">Start the local API to see saved notes.</Alert>
  }
  if (!notes.data || !categories.data) return <LinearProgress />

  const query = search.toLowerCase().trim()
  const items = notes.data.filter(
    (n) => n.leetcodeId && `${n.leetcodeId} ${n.title}`.toLowerCase().includes(query),
  )

  if (!items.length) {
    const message = search ? 'No matching problems.' : 'Your saved problems will appear here.'

    return <Typography color="text.secondary">{message}</Typography>
  }

  return (
    <Box
      component="nav"
      aria-label="Saved notes"
      sx={{ overflowY: 'auto', maxHeight: { xs: '25vh', md: '45vh' } }}
    >
      {categories.data.map((category) => {
        const group = items.filter((n) => n.category === category.slug)

        if (!group.length) return null

        return (
          <Box component="details" key={category.slug} open sx={{ mb: 1 }}>
            <Typography component="summary" variant="subtitle1" sx={{ cursor: 'pointer' }}>
              {category.name}
            </Typography>
            <Box
              sx={{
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
          Log practice
        </Button>
        <TextField
          type="search"
          label="Search problems"
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Typography variant="overline">DSA notebook</Typography>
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
