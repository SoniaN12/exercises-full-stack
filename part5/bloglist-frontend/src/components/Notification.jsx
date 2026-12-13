
import { Alert } from '@mui/material'

const Notification = ({ notification }) => {
  if (!notification) {
    return null
  }

  return (
    <Alert
      severity={
        notification.type === 'error'
          ? 'error'
          : 'success'
      }
      variant="filled"
      className={`notification ${notification.type}`}
      sx={{
        mb: 3,
        borderRadius: 2
      }}
    >
      {notification.message}
    </Alert>
  )
}

export default Notification
