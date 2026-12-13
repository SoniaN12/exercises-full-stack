
import { Link } from 'react-router-dom'
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Stack
} from '@mui/material'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import LogoutIcon from '@mui/icons-material/Logout'

const Navigation = ({ user, logout }) => {
  return (
    <AppBar
      position="static"
      elevation={2}
      sx={{ borderRadius: 2, mb: 4 }}
    >
      <Toolbar
        sx={{
          gap: 2,
          flexWrap: 'wrap',
          py: 1
        }}
      >
        <ArticleOutlinedIcon />

        <Typography
          variant="h6"
          component="div"
          sx={{ fontWeight: 'bold' }}
        >
          Blog List
        </Typography>

        <Button
          component={Link}
          to="/"
          color="inherit"
        >
          Blogs
        </Button>

        {user ? (
          <>
            <Button
              component={Link}
              to="/create"
              color="inherit"
            >
              Create new blog
            </Button>

            <Box sx={{ flexGrow: 1 }} />

            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              flexWrap="wrap"
            >
              <Typography variant="body2">
                {user.name || user.username} logged in
              </Typography>

              <Button
                variant="outlined"
                color="inherit"
                onClick={logout}
                startIcon={<LogoutIcon />}
              >
                Logout
              </Button>
            </Stack>
          </>
        ) : (
          <>
            <Box sx={{ flexGrow: 1 }} />

            <Button
              component={Link}
              to="/login"
              color="inherit"
              variant="outlined"
            >
              Login
            </Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  )
}

export default Navigation
