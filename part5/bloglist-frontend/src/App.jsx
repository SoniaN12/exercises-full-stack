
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
  const blogFormRef = useRef(null)

  // Display notifications
  const showNotification = (message, type = 'success') => {
    clearTimeout(notificationTimer.current)

    setNotification({ message, type })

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
          'Invalid username or password',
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
      const savedBlog = await blogService.create(
        newBlog
      )

      // Preserve the creator's information
      const blogWithUser = {
        ...savedBlog,
        user: {
          id:
            savedBlog.user?.id ||
            savedBlog.user?._id ||
            savedBlog.user,
          username: user.username,
          name: user.name
        }
      }

      setBlogs(previousBlogs =>
        previousBlogs.concat(blogWithUser)
      )

      // Hide the creation form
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

  // Exercises 5.8 and 5.9: Increase likes
  const likeBlog = async blog => {
    try {
      const updatedBlog = {
        title: blog.title,
        author: blog.author,
        url: blog.url,
        likes: Number(blog.likes ?? 0) + 1,
        user:
          blog.user?.id ||
          blog.user?._id ||
          blog.user
      }

      const returnedBlog = await blogService.update(
        blog.id,
        updatedBlog
      )

      // Preserve the creator's name and username
      const blogWithUser = {
        ...blog,
        ...returnedBlog,
        user:
          returnedBlog.user &&
          typeof returnedBlog.user === 'object'
            ? returnedBlog.user
            : blog.user
      }

      // Update the blog in React state
      setBlogs(previousBlogs =>
        previousBlogs.map(item =>
          item.id === blog.id
            ? blogWithUser
            : item
        )
      )
    } catch (error) {
      console.error('Failed to update likes', error)

      showNotification(
        error.response?.data?.error ||
          'Failed to update likes',
        'error'
      )
    }
  }

  // Exercise 5.11: Delete a blog
  const removeBlog = async blog => {
    // Check whether the logged-in user owns the blog
    if (
      !user?.username ||
      blog.user?.username !== user.username
    ) {
      showNotification(
        'You can only remove blogs you created',
        'error'
      )

      return
    }

    const confirmed = window.confirm(
      `Remove blog ${blog.title} by ${blog.author}?`
    )

    if (!confirmed) {
      return
    }

    try {
      await blogService.remove(blog.id)

      // Remove the deleted blog from React state
      setBlogs(previousBlogs =>
        previousBlogs.filter(
          item => item.id !== blog.id
        )
      )

      showNotification(
        `Blog ${blog.title} removed successfully`
      )
    } catch (error) {
      console.error('Failed to remove blog', error)

      if (error.response?.status === 401) {
        handleLogout()

        showNotification(
          'Session expired. Please log in again.',
          'error'
        )
      } else if (error.response?.status === 403) {
        showNotification(
          'Only the creator can remove this blog',
          'error'
        )
      } else {
        showNotification(
          error.response?.data?.error ||
            'Failed to remove blog',
          'error'
        )
      }
    }
  }

  // Exercise 5.10: Sort blogs by descending likes
  const sortedBlogs = [...blogs].sort(
    (a, b) =>
      Number(b.likes ?? 0) - Number(a.likes ?? 0)
  )

  // Display login page when logged out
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

      <Togglable
        buttonLabel="Create new blog"
        ref={blogFormRef}
      >
        <BlogForm createBlog={addBlog} />
      </Togglable>

      <h2>Blog list</h2>

      {/* Display blogs in order of likes */}
      {sortedBlogs.map(blog =>
        <Blog
          key={blog.id}
          blog={blog}
          user={user}
          likeBlog={likeBlog}
          removeBlog={removeBlog}
        />
      )}
    </div>
  )
}

export default App
