
const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const logger = require('../utils/logger')

// GET all blogs
blogsRouter.get('/', async (request, response, next) => {
  try {
    const blogs = await Blog.find({})

    response.json(blogs)
  } catch (error) {
    next(error)
  }
})

// POST a new blog
blogsRouter.post('/', async (request, response, next) => {
  try {
    const blog = new Blog(request.body)

    const savedBlog = await blog.save()

    logger.info('Blog successfully saved')

    response.status(201).json(savedBlog)
  } catch (error) {
    next(error)
  }
})

// DELETE a blog
blogsRouter.delete('/:id', async (request, response, next) => {
  try {
    const deletedBlog = await Blog.findByIdAndDelete(
      request.params.id
    )

    if (!deletedBlog) {
      return response.status(404).end()
    }

    logger.info('Blog successfully deleted')

    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

module.exports = blogsRouter