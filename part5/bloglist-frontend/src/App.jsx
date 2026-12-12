
import { useState, useEffect } from 'react'

import Blog from './components/Blog'
import BlogForm from './components/BlogForm'

import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)

  // Retrieve blogs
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

  // Login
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
    } catch (error) {
      console.error('Login failed', error)
    }
  }

  // Logout
  const handleLogout = () => {
    window.localStorage.removeItem(
      'loggedBlogappUser'
    )

    blogService.setToken(null)

    setUser(null)
    setUsername('')
    setPassword('')
  }

  // Exercise 5.3: Create a blog
  const addBlog = async newBlog => {
    try {
      const savedBlog = await blogService.create(
        newBlog
      )

      setBlogs(previousBlogs =>
        previousBlogs.concat(savedBlog)
      )

      return true
    } catch (error) {
      console.error('Failed to create blog', error)

      return false
    }
  }

  // Login page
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

  // Blog page
  return (
    <div>
      <h2>Blogs</h2>

      <p>
        {user.name || user.username} logged in{' '}
        <button onClick={handleLogout}>
          Logout
        </button>
      </p>

      <BlogForm createBlog={addBlog} />

      <h2>Blog list</h2>

      {blogs.map(blog =>
        <Blog key={blog.id} blog={blog} />
      )}
    </div>
  )
}

export default App
