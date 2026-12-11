
require('dotenv').config()

const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const path = require('path')
const Person = require('./models/person')

const app = express()

app.use(cors())
app.use(express.json())

// Morgan request logging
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

// Exercise 3.13: Retrieve all contacts
app.get('/api/persons', (request, response) => {
  Person.find({})
    .then(persons => {
      response.json(persons)
    })
    .catch(error => {
      console.error(error.message)
      response.status(500).json({
        error: 'Failed to retrieve contacts'
      })
    })
})

// Display phonebook information
app.get('/info', (request, response) => {
  Person.countDocuments({})
    .then(count => {
      response.send(`
        <p>Phonebook has info for ${count} people</p>
        <p>${new Date()}</p>
      `)
    })
    .catch(error => {
      response.status(500).json({
        error: error.message
      })
    })
})

// Retrieve an individual contact
app.get('/api/persons/:id', (request, response) => {
  Person.findById(request.params.id)
    .then(person => {
      if (person) {
        response.json(person)
      } else {
        response.status(404).end()
      }
    })
    .catch(error => {
      response.status(400).json({
        error: 'Invalid ID'
      })
    })
})

// Exercise 3.14: Save a new contact
app.post('/api/persons', (request, response) => {
  const body = request.body || {}

  console.log('POST request received')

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
    .catch(error => {
      console.error('Error saving contact:', error.message)

      response.status(500).json({
        error: 'Failed to save contact'
      })
    })
})

app.delete('/api/persons/:id', (request, response) => {
  Person.findByIdAndDelete(request.params.id)
    .then(() => {
      console.log('Contact deleted from MongoDB')
      response.status(204).end()
    })
    .catch(error => {
      response.status(400).json({
        error: 'Invalid ID'
      })
    })
})

// Start the server
const PORT = process.env.PORT || 3001

const server = app.listen(PORT)

server.on('listening', () => {
  console.log(`Server running on port ${PORT}`)
})

server.on('error', (error) => {
  console.error('Server startup error:', error.message)
  process.exit(1)
})
