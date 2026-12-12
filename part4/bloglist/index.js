
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')

const app = express()

const blogSchema = mongoose.Schema({
  title: String,
  author: String,
  url: String,
  likes: Number
})

const Blog = mongoose.model('Blog', blogSchema)

app.use(cors())
app.use(express.json())

app.get('/api/blogs', (request, response) => {
  Blog.find({})
    .then(blogs => {
      response.json(blogs)
    })
    .catch(error => {
      console.error(error.message)
      response.status(500).json({
        error: 'Failed to retrieve blogs'
      })
    })
})

app.post('/api/blogs', (request, response) => {
  const blog = new Blog(request.body)

  blog.save()
    .then(result => {
      console.log('Blog successfully saved')
      response.status(201).json(result)
    })
    .catch(error => {
      console.error(error.message)
      response.status(500).json({
        error: 'Failed to save blog'
      })
    })
})

const PORT = process.env.PORT || 3003

console.log('Connecting to MongoDB')

mongoose.connect(process.env.MONGODB_URI, { family: 4 })
  .then(() => {
    console.log('Connected to MongoDB')

    const server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })

    server.on('error', error => {
      console.error('Server startup error:', error.message)
      process.exit(1)
    })
  })
  .catch(error => {
    console.error('Error connecting to MongoDB:', error.message)
    process.exit(1)
  })
