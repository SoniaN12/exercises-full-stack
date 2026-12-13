
import { useState } from 'react'
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack
} from '@mui/material'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async event => {
    event.preventDefault()

    await login({ username, password })
  }

  return (
    <Paper
      elevation={3}
      sx={{
        maxWidth: 450,
        mx: 'auto',
        mt: 5,
        p: 4
      }}
    >
      <Stack spacing={2} alignItems="center">
        <Box
          sx={{
            bgcolor: 'primary.main',
            color: 'white',
            borderRadius: '50%',
            p: 1.5,
            display: 'flex'
          }}
        >
          <LockOutlinedIcon />
        </Box>

        <Typography variant="h5" component="h2">
          Log in to application
        </Typography>

        <Typography color="text.secondary">
          Enter your credentials to continue
        </Typography>
      </Stack>

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ mt: 3 }}
      >
        <Stack spacing={3}>
          <TextField
            label="Username:"
            name="username"
            value={username}
            onChange={event =>
              setUsername(event.target.value)
            }
            autoComplete="username"
            fullWidth
            required
          />

          <TextField
            label="Password:"
            name="password"
            type="password"
            value={password}
            onChange={event =>
              setPassword(event.target.value)
            }
            autoComplete="current-password"
            fullWidth
            required
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
          >
            Login
          </Button>
        </Stack>
      </Box>
    </Paper>
  )
}

export default LoginForm
