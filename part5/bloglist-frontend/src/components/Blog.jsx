
import { useState } from 'react'

const Blog = ({ blog, user, likeBlog, removeBlog }) => {
  const [liking, setLiking] = useState(false)

  if (!blog) {
    return <p>Blog not found</p>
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
    <div className="single-blog">
      <h2>{blog.title}</h2>

      <p>Author: {blog.author}</p>

      <p>
        <a
          href={blog.url}
          target="_blank"
          rel="noreferrer"
        >
          {blog.url}
        </a>
      </p>

      <div>
        <span className="blog-likes">
          Likes: {blog.likes ?? 0}
        </span>

        {' '}

        {user && (
          <button
            onClick={handleLike}
            disabled={liking}
          >
            Like
          </button>
        )}
      </div>

      <p>
        Added by:{' '}
        {blog.user?.name ||
          blog.user?.username ||
          'Unknown creator'}
      </p>

      {isCreator && (
        <button
          className="remove-button"
          onClick={() => removeBlog(blog)}
        >
          Remove
        </button>
      )}
    </div>
  )
}

export default Blog
