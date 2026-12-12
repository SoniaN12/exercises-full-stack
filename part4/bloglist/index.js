
const app = require('./app')
const config = require('./utils/config')
const logger = require('./utils/logger')

const startServer = async () => {
  try {
    await app.databaseConnection

    const server = app.listen(config.PORT, () => {
      logger.info(`Server running on port ${config.PORT}`)
    })

    server.on('error', error => {
      logger.error('Server startup error:', error.message)
      process.exit(1)
    })
  } catch (error) {
    logger.error('Database connection error:', error.message)
    process.exit(1)
  }
}

startServer()
