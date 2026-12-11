
require('dotenv').config()

const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const path = require('path')
const Person = require('./models/person')

const app = express()

app.use(cors())
app.use(express.json())

// Morgan middleware
morgan.token('body', (request) => {
  return request.method === 'POST'
    ? JSON.stringify(request.body)
    : ''
})

app.use(morgan(
  ':method :url :status :res[content-length] - :response-time ms :body'
))

// Serve frontend
app.use(express.static(path.join(__dirname, 'dist')))

// Retrieve all contacts
app.get('/api/persons', (request, response, next) => {
  Person.find({})
    .then(persons => {
      response.json(persons)
    })
    .catch(error => next(error))
})

// Phonebook information
app.get('/info', (request, response, next) => {
  Person.countDocuments({})
    .then(count => {
      response.send(`
        <p>Phonebook has info for ${count} people</p>
        <p>${new Date()}</p>
      `)
    })
    .catch(error => next(error))
})

// Retrieve individual contact
app.get('/api/persons/:id', (request, response, next) => {
  Person.findById(request.params.id)
    .then(person => {
      if (person) {
        response.json(person)
      } else {
        response.status(404).end()
      }
    })
    .catch(error => next(error))
})

// Add new contact
app.post('/api/persons', (request, response, next) => {
  const body = request.body || {}

  if (typeof body.name !== 'string' ||
      !body.name.trim() ||
      typeof body.number !== 'string' ||
      !body.number.trim()) {
    return response.status(400).json({
      error: 'name or number is missing'
    })
  }

  const person = new Person({
    name: body.name.trim(),
    number: body.number.trim()
  })

  person.save()
    .then(savedPerson => {
      console.log('Contact successfully saved to MongoDB')
      response.status(201).json(savedPerson)
    })
    .catch(error => next(error))
})

// Delete contact
app.delete('/api/persons/:id', (request, response, next) => {
  Person.findByIdAndDelete(request.params.id)
    .then(() => {
      console.log('Contact deleted from MongoDB')
      response.status(204).end()
    })
    .catch(error => next(error))
})

// Update existing contact
app.put('/api/persons/:id', (request, response, next) => {
  const body = request.body || {}

  if (typeof body.name !== 'string' ||
      !body.name.trim() ||
      typeof body.number !== 'string' ||
      !body.number.trim()) {
    return response.status(400).json({
      error: 'name or number is missing'
    })
  }

  const person = {
    name: body.name.trim(),
    number: body.number.trim()
  }

  Person.findByIdAndUpdate(
    request.params.id,
    person,
    {
      new: true,
      runValidators: true
    }
  )
    .then(updatedPerson => {
      if (updatedPerson) {
        console.log('Contact updated in MongoDB')
        response.json(updatedPerson)
      } else {
        response.status(404).end()
      }
    })
    .catch(error => next(error))
})

// Unknown endpoint middleware
const unknownEndpoint = (request, response) => {
  response.status(404).json({
    error: 'unknown endpoint'
  })
}

app.use(unknownEndpoint)

// Error handler middleware
const errorHandler = (error, request, response, next) => {
  console.error(error.message)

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

  return response.status(500).json({
    error: 'internal server error'
  })
}

app.use(errorHandler)

// Start server
const PORT = process.env.PORT || 3001

const server = app.listen(PORT)

server.on('listening', () => {
  console.log(`Server running on port ${PORT}`)
})

server.on('error', (error) => {
  console.error('Server startup error:', error.message)
  process.exit(1)
})
