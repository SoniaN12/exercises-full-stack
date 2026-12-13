
import { useState } from 'react'
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Stack,
  Divider,
  Chip,
  Link
} from '@mui/material'
import ThumbUpOutlinedIcon from '@mui/icons-material/ThumbUpOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'

const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  const [liking, setLiking] = useState(false)

  if (!blog) {
    return <p>Blog not found</p>
  }

  const isCreator =
    Boolean(user?.username) &&
    blog.user?.username === user.username

  const handleLike = async () => {
    setLiking(true)

    try {
      await likeBlog(blog)
    } finally {
      setLiking(false)
    }
  }

  return (
    <Card
      elevation={3}
      className="single-blog"
      sx={{
        maxWidth: 800,
        mx: 'auto',
        mt: 4
      }}
    >
      <CardContent sx={{ p: 4 }}>
        <Stack spacing={3}>
          <Typography
            variant="h4"
            component="h2"
            color="primary"
            fontWeight="bold"
          >
            {blog.title}
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
          >
            Author: {blog.author}
          </Typography>

          <Divider />

          <Link
            href={blog.url}
            target="_blank"
            rel="noreferrer"
            underline="hover"
            sx={{ overflowWrap: 'anywhere' }}
          >
            {blog.url}
          </Link>

          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
          >
            <Chip
              className="blog-likes"
              label={`Likes: ${blog.likes ?? 0}`}
              color="primary"
              variant="outlined"
            />

            {user && (
              <Button
                variant="contained"
                startIcon={<ThumbUpOutlinedIcon />}
                onClick={handleLike}
                disabled={liking}
              >
                Like
              </Button>
            )}
          </Stack>

          <Divider />

          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
          >
            <PersonOutlineIcon color="action" />

            <Typography color="text.secondary">
              Added by:{' '}
              {blog.user?.name ||
                blog.user?.username ||
                'Unknown creator'}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>

      {isCreator && (
        <CardActions sx={{ px: 4, pb: 4 }}>
          <Button
            variant="outlined"
            color="error"
            className="remove-button"
            startIcon={<DeleteOutlineIcon />}
            onClick={() => removeBlog(blog)}
          >
            Remove
          </Button>
        </CardActions>
      )}
    </Card>
  )
}

export default Blog
