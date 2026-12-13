
const testingRouter = require('express').Router()
const mongoose = require('mongoose')
const Blog = require('../models/blog')
const User = require('../models/user')

testingRouter.post('/reset', async (request, response, next) => {
  try {
    if (
      process.env.NODE_ENV !== 'test' ||
      mongoose.connection.name !== 'bloglist_test'
    ) {
      return response.status(403).json({
        error: 'Database reset is only allowed in the test database'
      })
    }

    await Blog.deleteMany({})
    await User.deleteMany({})

    response.status(204).end()
  } catch (error) {
    next(error)
  }
})

module.exports = testingRouter
