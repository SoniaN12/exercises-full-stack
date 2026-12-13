
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import App from './App'
import './index.css'

const theme = createTheme({
  palette: {
    primary: {
      main: '#172b4d'
    },
    secondary: {
      main: '#2563eb'
    },
    background: {
      default: '#f4f6fa',
      paper: '#ffffff'
    },
    error: {
      main: '#c62828'
    },
    success: {
      main: '#2e7d32'
    }
  },
  typography: {
    fontFamily: 'Arial, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600
    }
  },
  shape: {
    borderRadius: 10
  }
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />

    <BrowserRouter>
      <App />
    </BrowserRouter>
  </ThemeProvider>
)
