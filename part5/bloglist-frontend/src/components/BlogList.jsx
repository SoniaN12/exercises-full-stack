
import { Link } from 'react-router-dom'
import {
  Box,
  Typography,
  Paper,
  List,
  ListItemButton,
  ListItemText,
  Chip
} from '@mui/material'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'

const BlogList = ({ blogs }) => {
  const sortedBlogs = [...blogs].sort(
    (a, b) => (b.likes ?? 0) - (a.likes ?? 0)
  )

  return (
    <Box>
      <Typography
        variant="h4"
        component="h2"
        color="primary"
        fontWeight="bold"
        gutterBottom
      >
        Blogs
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mb: 3 }}
      >
        Explore articles shared by the community.
      </Typography>

      {sortedBlogs.length === 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography color="text.secondary">
            No blogs available yet.
          </Typography>
        </Paper>
      )}

      <List disablePadding>
        {sortedBlogs.map(blog => (
          <Paper
            key={blog.id}
            elevation={1}
            className="blog"
            sx={{ mb: 2, overflow: 'hidden' }}
          >
            <ListItemButton
              component={Link}
              to={`/blogs/${blog.id}`}
              aria-label={`${blog.title} ${blog.author}`}
              sx={{ p: 2.5 }}
            >
              <ListItemText
                primary={blog.title}
                secondary={`By ${blog.author}`}
                primaryTypographyProps={{
                  fontWeight: 'bold'
                }}
              />

              <Chip
                label={`${blog.likes ?? 0} likes`}
                size="small"
                variant="outlined"
                sx={{ mr: 1 }}
              />

              <ChevronRightIcon color="action" />
            </ListItemButton>
          </Paper>
        ))}
      </List>
    </Box>
  )
}

export default BlogList
