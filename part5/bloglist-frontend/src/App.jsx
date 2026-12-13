
import { useState, useEffect, useRef } from 'react'

import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'
import Togglable from './components/Togglable'

import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)

  const notificationTimer = useRef(null)

  // Exercise 5.5: Control blog form visibility
  const blogFormRef = useRef(null)

  // Display notifications
  const showNotification = (message, type = 'success') => {
    clearTimeout(notificationTimer.current)

    setNotification({
      message,
      type
    })

    notificationTimer.current = setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  // Retrieve blogs from the backend
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogs = await blogService.getAll()
        setBlogs(blogs)
      } catch (error) {
        showNotification(
          'Failed to load blogs',
          'error'
        )
      }
    }

    fetchBlogs()

    return () => {
      clearTimeout(notificationTimer.current)
    }
  }, [])

  // Restore saved login
  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem(
      'loggedBlogappUser'
    )

    if (loggedUserJSON) {
      try {
        const savedUser = JSON.parse(loggedUserJSON)

        setUser(savedUser)
        blogService.setToken(savedUser.token)
      } catch (error) {
        window.localStorage.removeItem(
          'loggedBlogappUser'
        )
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

      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedInUser)
      )

      blogService.setToken(loggedInUser.token)

      setUser(loggedInUser)
      setUsername('')
      setPassword('')

      showNotification(
        `Welcome ${loggedInUser.name || loggedInUser.username}`
      )
    } catch (error) {
      showNotification(
        error.response?.data?.error ||
          'Login failed. Please try again.',
        'error'
      )
    }
  }

  // Logout functionality
  const handleLogout = () => {
    window.localStorage.removeItem(
      'loggedBlogappUser'
    )

    blogService.setToken(null)

    setUser(null)
    setUsername('')
    setPassword('')

    clearTimeout(notificationTimer.current)
    setNotification(null)
  }

  // Create a new blog
  const addBlog = async newBlog => {
    try {
      const savedBlog = await blogService.create(newBlog)

      setBlogs(previousBlogs =>
        previousBlogs.concat(savedBlog)
      )

      // Exercise 5.5: Hide form after creation
      blogFormRef.current?.hide()

      showNotification(
        `A new blog ${savedBlog.title} by ${savedBlog.author} added`
      )

      return true
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout()

        showNotification(
          'Session expired. Please log in again.',
          'error'
        )
      } else {
        showNotification(
          error.response?.data?.error ||
            'Failed to create blog',
          'error'
        )
      }

      return false
    }
  }

  // Display login form when logged out
  if (user === null) {
    return (
      <div>
        <h2>Log in to application</h2>

        <Notification notification={notification} />

        <form onSubmit={handleLogin}>
          <div>
            <label>
              Username:
              <input
                type="text"
                name="Username"
                value={username}
                onChange={({ target }) =>
                  setUsername(target.value)
                }
              />
            </label>
          </div>

          <div>
            <label>
              Password:
              <input
                type="password"
                name="Password"
                value={password}
                onChange={({ target }) =>
                  setPassword(target.value)
                }
              />
            </label>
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

      <Notification notification={notification} />

      <p>
        {user.name || user.username} logged in{' '}

        <button onClick={handleLogout}>
          Logout
        </button>
      </p>

      {/* Exercise 5.5: Togglable blog form */}
      <Togglable
        buttonLabel="Create new blog"
        ref={blogFormRef}
      >
        <BlogForm createBlog={addBlog} />
      </Togglable>

      <h2>Blog list</h2>

      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </div>
  )
}

export default App
