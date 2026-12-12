
const Blog = require('../models/blog')

const initialBlogs = [
  {
    title: 'Introduction to React',
    author: 'Test Author One',
    url: 'https://example.com/react',
    likes: 5
  },
  {
    title: 'Understanding Express',
    author: 'Test Author Two',
    url: 'https://example.com/express',
    likes: 10
  },
  {
    title: 'MongoDB for Beginners',
    author: 'Test Author Three',
    url: 'https://example.com/mongodb',
    likes: 15
  }
]

const blogsInDb = async () => {
  const blogs = await Blog.find({})

  return blogs.map(blog => blog.toJSON())
}

module.exports = {
  initialBlogs,
  blogsInDb
}
