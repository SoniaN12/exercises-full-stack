
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')

const app = express()

app.use(cors())
app.use(express.json())

morgan.token('body', (request) => {
  if (request.method === 'POST') {
    return JSON.stringify(request.body)
  }

  return ''
})

// Morgan logging configuration
app.use(
  morgan(
    ':method :url :status :res[content-length] - :response-time ms :body'
  )
)

let persons = [
  {
    id: '1',
    name: 'Arto Hellas',
    number: '040-123456'
  },
  {
    id: '2',
    name: 'Ada Lovelace',
    number: '39-44-5323523'
  },
  {
    id: '3',
    name: 'Dan Abramov',
    number: '12-43-234345'
  },
  {
    id: '4',
    name: 'Mary Poppendieck',
    number: '39-23-6423122'
  }
]

// Exercise 3.1: Get all contacts
app.get('/api/persons', (request, response) => {
  response.json(persons)
})

// Exercise 3.2: Phonebook information
app.get('/info', (request, response) => {
  const time = new Date()

  response.send(`
    <p>Phonebook has info for ${persons.length} people</p>
    <p>${time}</p>
  `)
})

// Exercise 3.3: Get a single contact
app.get('/api/persons/:id', (request, response) => {
  const id = request.params.id

  const person = persons.find(person => person.id === id)

  if (person) {
    response.json(person)
  } else {
    response.status(404).end()
  }
})

// Exercise 3.4: Delete a contact
app.delete('/api/persons/:id', (request, response) => {
  const id = request.params.id

  persons = persons.filter(person => person.id !== id)

  response.status(204).end()
})

// Exercise 3.5: Generate a random ID
const generateId = () => {
  let id

  do {
    id = Math.floor(Math.random() * 1000000000).toString()
  } while (persons.some(person => person.id === id))

  return id
}

// Exercises 3.5 and 3.6: Create and validate contacts
app.post('/api/persons', (request, response) => {
  const body = request.body || {}

  if (typeof body.name !== 'string' || !body.name.trim()) {
    return response.status(400).json({
      error: 'name is missing'
    })
  }

  if (typeof body.number !== 'string' || !body.number.trim()) {
    return response.status(400).json({
      error: 'number is missing'
    })
  }

  const name = body.name.trim()
  const number = body.number.trim()

  const existingPerson = persons.find(
    person => person.name === name
  )

  if (existingPerson) {
    return response.status(400).json({
      error: 'name must be unique'
    })
  }

  const person = {
    id: generateId(),
    name: name,
    number: number
  }

  persons = persons.concat(person)

  response.status(201).json(person)
})

// Start the server
const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
