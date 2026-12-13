import { Box } from '@mui/material'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export function Markdown({ text }: { text: string }) {
  return (
    <Box
      sx={(theme) => ({
        '& h1, & h2, & h3': theme.typography.h2,
        '& a': { color: 'primary.main' },
        '& code': { backgroundColor: theme.retro.tint, px: 0.5 },
        '& pre': { overflowX: 'auto', p: 2, backgroundColor: theme.retro.tint },
        '& table': { display: 'block', overflowX: 'auto', borderCollapse: 'collapse' },
        '& th, & td': { border: 1, borderColor: 'divider', p: 1 },
      })}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{ img: () => null }}>
        {text}
      </ReactMarkdown>
    </Box>
  )
}
