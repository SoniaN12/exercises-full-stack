
import { useState } from 'react'
import {
  Paper,
  Box,
  Typography,
  TextField,
  Button,
  Stack
} from '@mui/material'
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = async event => {
    event.preventDefault()

    const success = await createBlog({
      title,
      author,
      url
    })

    if (success) {
      setTitle('')
      setAuthor('')
      setUrl('')
    }
  }

  return (
    <Paper
      elevation={3}
      sx={{
        maxWidth: 600,
        mx: 'auto',
        mt: 5,
        p: 4
      }}
    >
      <Typography
        variant="h5"
        component="h2"
        gutterBottom
      >
        Create new blog
      </Typography>

      <Typography color="text.secondary">
        Share an interesting article with the community.
      </Typography>

      <Box
        component="form"
        onSubmit={addBlog}
        sx={{ mt: 3 }}
      >
        <Stack spacing={3}>
          <TextField
            label="Title:"
            name="title"
            value={title}
            onChange={event =>
              setTitle(event.target.value)
            }
            fullWidth
            required
          />

          <TextField
            label="Author:"
            name="author"
            value={author}
            onChange={event =>
              setAuthor(event.target.value)
            }
            fullWidth
          />

          <TextField
            label="URL:"
            name="url"
            value={url}
            onChange={event =>
              setUrl(event.target.value)
            }
            fullWidth
            required
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={<AddCircleOutlineIcon />}
          >
            Create
          </Button>
        </Stack>
      </Box>
    </Paper>
  )
}

export default BlogForm
