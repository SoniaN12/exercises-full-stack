
import { useState, useEffect } from 'react'
import Blog from './components/Blog'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)

  // Fetch blogs from the backend
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogs = await blogService.getAll()
        setBlogs(blogs)
      } catch (error) {
        console.error('Failed to fetch blogs', error)
      }
    }

    fetchBlogs()
  }, [])

  // Exercise 5.2: Restore saved login
  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem(
      'loggedBlogappUser'
    )

    if (loggedUserJSON) {
      try {
        const savedUser = JSON.parse(loggedUserJSON)
        setUser(savedUser)
      } catch (error) {
        window.localStorage.removeItem('loggedBlogappUser')
      }
    }
  }, [])

  // Login functionality
  const handleLogin = async event => {
    event.preventDefault()

    try {
      const loggedInUser = await loginService.login({
        username,
        password
      })

      // Save user details in local storage
      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedInUser)
      )

      setUser(loggedInUser)
      setUsername('')
      setPassword('')
    } catch (error) {
      console.error('Login failed', error)
    }
  }

  // Exercise 5.2: Logout functionality
  const handleLogout = () => {
    window.localStorage.removeItem(
      'loggedBlogappUser'
    )

    setUser(null)
    setUsername('')
    setPassword('')
  }

  // Display login form when logged out
  if (user === null) {
    return (
      <div>
        <h2>Log in to application</h2>

        <form onSubmit={handleLogin}>
          <div>
            Username:
            <input
              value={username}
              onChange={({ target }) =>
                setUsername(target.value)
              }
            />
          </div>

          <div>
            Password:
            <input
              type="password"
              value={password}
              onChange={({ target }) =>
                setPassword(target.value)
              }
            />
          </div>

          <button type="submit">
            Login
          </button>
        </form>
      </div>
    )
  }

  // Display blogs when logged in
  return (
    <div>
      <h2>Blogs</h2>

      <p>
        {user.name || user.username} logged in{' '}
        <button onClick={handleLogout}>
          Logout
        </button>
      </p>

      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </div>
  )
}

export default App
