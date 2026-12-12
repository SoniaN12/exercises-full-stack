
const jwt = require('jsonwebtoken')
const logger = require('./logger')
const User = require('../models/user')

const requestLogger = (request, response, next) => {
  logger.info('Method:', request.method)
  logger.info('Path:', request.path)
  logger.info('---')
  next()
}

// Exercise 4.20
const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')

  if (
    authorization &&
    authorization.toLowerCase().startsWith('bearer ')
  ) {
    request.token = authorization.substring(7)
  } else {
    request.token = null
  }

  next()
}

// Exercise 4.22
const userExtractor = async (request, response, next) => {
  try {
    if (!request.token) {
      return response.status(401).json({
        error: 'Token missing'
      })
    }

    const decodedToken = jwt.verify(
      request.token,
      process.env.SECRET
    )

    if (!decodedToken.id) {
      return response.status(401).json({
        error: 'Token invalid'
      })
    }

    const user = await User.findById(decodedToken.id)

    if (!user) {
      return response.status(401).json({
        error: 'User not found'
      })
    }

    request.user = user

    next()
  } catch (error) {
    next(error)
  }
}

const unknownEndpoint = (request, response) => {
  response.status(404).json({
    error: 'unknown endpoint'
  })
}

const errorHandler = (error, request, response, next) => {
  logger.error(error.message)

  if (response.headersSent) {
    return next(error)
  }

  if (error.name === 'CastError') {
    return response.status(400).json({
      error: 'malformatted id'
    })
  }

  if (error.name === 'ValidationError') {
    return response.status(400).json({
      error: error.message
    })
  }

  if (error.code === 11000) {
    return response.status(400).json({
      error: 'Username must be unique'
    })
  }

  if (error.name === 'JsonWebTokenError') {
    return response.status(401).json({
      error: 'Token invalid'
    })
  }

  if (error.name === 'TokenExpiredError') {
    return response.status(401).json({
      error: 'Token expired'
    })
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({
      error: 'invalid JSON'
    })
  }

  response.status(500).json({
    error: 'internal server error'
  })
}

module.exports = {
  requestLogger,
  tokenExtractor,
  userExtractor,
  unknownEndpoint,
  errorHandler
}
