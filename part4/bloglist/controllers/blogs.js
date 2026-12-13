
const blogsRouter = require('express').Router()
const Blog = require('../models/blog')
const User = require('../models/user')
const middleware = require('../utils/middleware')

// Retrieve all blogs
blogsRouter.get('/', async (request, response, next) => {
  try {
    const blogs = await Blog.find({}).populate(
      'user',
      { username: 1, name: 1 }
    )

    response.json(blogs)
  } catch (error) {
    next(error)
  }
})

// Exercise 4.19: Authenticated blog creation
blogsRouter.post(
  '/',
  middleware.userExtractor,
  async (request, response, next) => {
    try {
      const body = request.body
      const user = request.user

      const blog = new Blog({
        title: body.title,
        author: body.author,
        url: body.url,
        likes: body.likes,
        user: user._id
      })

      const savedBlog = await blog.save()

      user.blogs = user.blogs.concat(savedBlog._id)

      await user.save()

      response.status(201).json(savedBlog)
    } catch (error) {
      next(error)
    }
  }
)

// Exercise 4.21: Only the creator can delete a blog
blogsRouter.delete(
  '/:id',
  middleware.userExtractor,
  async (request, response, next) => {
    try {
      const blog = await Blog.findById(request.params.id)

      if (!blog) {
        return response.status(404).json({
          error: 'Blog not found'
        })
      }

      const user = request.user

      if (
        !blog.user ||
        blog.user.toString() !== user._id.toString()
      ) {
        return response.status(403).json({
          error: 'Only the creator can delete this blog'
        })
      }

      await Blog.findByIdAndDelete(blog._id)

      await User.findByIdAndUpdate(user._id, {
        $pull: { blogs: blog._id }
      })

      response.status(204).end()
    } catch (error) {
      next(error)
    }
  }
)

// Update a blog

blogsRouter.put('/:id', async (request, response, next) => {
  try {
    const body = request.body
    const blog = {}

    if (body.title !== undefined) {
      blog.title = body.title
    }

    if (body.author !== undefined) {
      blog.author = body.author
    }

    if (body.url !== undefined) {
      blog.url = body.url
    }

    if (body.likes !== undefined) {
      blog.likes = body.likes
    }

    const updatedBlog = await Blog.findByIdAndUpdate(
      request.params.id,
      blog,
      {
        new: true,
        runValidators: true
      }
    ).populate('user', {
      username: 1,
      name: 1
    })

    if (!updatedBlog) {
      return response.status(404).json({
        error: 'Blog not found'
      })
    }

    response.json(updatedBlog)
  } catch (error) {
    next(error)
  }
})


module.exports = blogsRouter
