
const logger = require('./logger')

const requestLogger = (request, response, next) => {
  logger.info('Method:', request.method)
  logger.info('Path:', request.path)
  logger.info('---')

  next()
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

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({
      error: 'invalid JSON'
    })
  }

  if (error.code === 11000) {
  return response.status(400).json({
    error: 'Username must be unique'
  })
}

  response.status(500).json({
    error: 'internal server error'
  })
}

module.exports = {
  requestLogger,
  unknownEndpoint,
  errorHandler
}
