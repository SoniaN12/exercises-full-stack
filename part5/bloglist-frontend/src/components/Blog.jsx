
import { useState } from 'react'

const Blog = ({ blog }) => {
  const [visible, setVisible] = useState(false)

  const toggleDetails = () => {
    setVisible(previous => !previous)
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
            Likes: {blog.likes}{' '}
            <button>Like</button>
          </div>

          <div>
            {blog.user?.name ||
              blog.user?.username ||
              'Unknown creator'}
          </div>
        </div>
      )}
    </div>
  )
}

export default Blog
