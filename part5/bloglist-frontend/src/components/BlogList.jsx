
import { Link } from 'react-router-dom'

const BlogList = ({ blogs }) => {
  const sortedBlogs = [...blogs].sort(
    (a, b) => (b.likes ?? 0) - (a.likes ?? 0)
  )

  return (
    <div>
      <h2>Blogs</h2>

      {sortedBlogs.map(blog => (
        <div key={blog.id} className="blog">
          <Link to={`/blogs/${blog.id}`}>
            {blog.title} {blog.author}
          </Link>
        </div>
      ))}
    </div>
  )
}

export default BlogList
