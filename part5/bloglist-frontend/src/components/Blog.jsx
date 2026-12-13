
import { useState } from 'react'

const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  const [visible, setVisible] = useState(false)
  const [liking, setLiking] = useState(false)

  const toggleDetails = () => {
    setVisible(previous => !previous)
  }

  const isCreator =
    Boolean(user?.username) &&
    blog.user?.username === user.username

  const handleLike = async () => {
    setLiking(true)

    try {
      await likeBlog(blog)
    } finally {
      setLiking(false)
    }
  }

  return (
    <div className="blog">
      <div>
        {blog.title} {blog.author}{' '}

        <button onClick={toggleDetails}>
          {visible ? 'Hide' : 'View'}
        </button>
      </div>

      {visible && (
        <div className="blog-details">
          <div>{blog.url}</div>

          <div>
            Likes: {blog.likes ?? 0}{' '}

            <button
              onClick={handleLike}
              disabled={liking}
            >
              Like
            </button>
          </div>

          <div>
            {blog.user?.name ||
              blog.user?.username ||
              'Unknown creator'}
          </div>

          {isCreator && (
            <button
              className="remove-button"
              onClick={() => removeBlog(blog)}
            >
              Remove
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog
