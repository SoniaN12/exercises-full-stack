
import { useState, useEffect, useRef } from 'react'
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams
} from 'react-router-dom'

import Navigation from './components/Navigation'
import LoginForm from './components/LoginForm'
import BlogList from './components/BlogList'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import Notification from './components/Notification'

import blogService from './services/blogs'
import loginService from './services/login'

const BlogPage = ({
  blogs,
  user,
  likeBlog,
  removeBlog,
  loading
}) => {
  const { id } = useParams()

  if (loading) {
    return <p>Loading blog...</p>
  }

  const blog = blogs.find(item => item.id === id)

  return (
    <Blog
      blog={blog}
      user={user}
      likeBlog={likeBlog}
      removeBlog={removeBlog}
    />
  )
}

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authReady, setAuthReady] = useState(false)

  const notificationTimer = useRef(null)
  const navigate = useNavigate()

  const showNotification = (message, type = 'success') => {
    clearTimeout(notificationTimer.current)

    setNotification({ message, type })

    notificationTimer.current = setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  useEffect(() => {
    blogService
      .getAll()
      .then(initialBlogs => {
        setBlogs(initialBlogs)
      })
      .catch(() => {
        setNotification({
          message: 'Failed to load blogs',
          type: 'error'
        })
      })
      .finally(() => {
        setLoading(false)
      })

    return () => {
      clearTimeout(notificationTimer.current)
    }
  }, [])

  useEffect(() => {
    const loggedUserJSON =
      window.localStorage.getItem('loggedBlogappUser')

    if (loggedUserJSON) {
      try {
        const savedUser = JSON.parse(loggedUserJSON)

        setUser(savedUser)
        blogService.setToken(savedUser.token)
      } catch {
        window.localStorage.removeItem(
          'loggedBlogappUser'
        )
      }
    }

    setAuthReady(true)
  }, [])

  const handleLogin = async credentials => {
    try {
      const loggedUser =
        await loginService.login(credentials)

      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedUser)
      )

      blogService.setToken(loggedUser.token)
      setUser(loggedUser)

      showNotification(
        `Welcome ${loggedUser.name || loggedUser.username}`
      )

      navigate('/')
    } catch (error) {
      showNotification(
        error.response?.data?.error ||
          'Invalid username or password',
        'error'
      )
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')

    blogService.setToken(null)
    setUser(null)

    clearTimeout(notificationTimer.current)
    setNotification(null)

    navigate('/')
  }

  const addBlog = async blogObject => {
    if (!user) {
      return false
    }

    try {
      const savedBlog =
        await blogService.create(blogObject)

      const newBlog = {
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

      setBlogs(previous => previous.concat(newBlog))

      showNotification(
        `A new blog ${newBlog.title} by ${newBlog.author} added`
      )

      navigate('/')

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

  const likeBlog = async blog => {
    if (!user) {
      return
    }

    try {
      const updatedBlog = await blogService.update(
        blog.id,
        {
          title: blog.title,
          author: blog.author,
          url: blog.url,
          likes: (blog.likes ?? 0) + 1,
          user: blog.user?.id || blog.user
        }
      )

      setBlogs(previous =>
        previous.map(item =>
          item.id === blog.id
            ? {
              ...updatedBlog,
              user: blog.user
            }
            : item
        )
      )
    } catch (error) {
      showNotification(
        error.response?.data?.error ||
          'Failed to like blog',
        'error'
      )
    }
  }

  const removeBlog = async blog => {
    if (
      !user ||
      blog.user?.username !== user.username
    ) {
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

      setBlogs(previous =>
        previous.filter(item => item.id !== blog.id)
      )

      showNotification(`Blog ${blog.title} removed`)

      navigate('/')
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
            'Failed to remove blog',
          'error'
        )
      }
    }
  }

  if (!authReady) {
    return <p>Loading application...</p>
  }

  return (
    <div className="app">
      <Navigation
        user={user}
        logout={handleLogout}
      />

      <Notification notification={notification} />

      <Routes>
        <Route
          path="/"
          element={
            loading
              ? <p>Loading blogs...</p>
              : <BlogList blogs={blogs} />
          }
        />

        <Route
          path="/login"
          element={
            user
              ? <Navigate to="/" replace />
              : <LoginForm login={handleLogin} />
          }
        />

        <Route
          path="/blogs/:id"
          element={
            <BlogPage
              blogs={blogs}
              user={user}
              likeBlog={likeBlog}
              removeBlog={removeBlog}
              loading={loading}
            />
          }
        />

        <Route
          path="/create"
          element={
            user
              ? <BlogForm createBlog={addBlog} />
              : <Navigate to="/login" replace />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </div>
  )
}

export default App
