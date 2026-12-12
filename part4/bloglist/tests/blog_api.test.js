
const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')

const app = require('../app')
const Blog = require('../models/blog')
const helper = require('./test_helper')

const api = supertest(app)

before(async () => {
  await app.databaseConnection

  assert.strictEqual(
    mongoose.connection.name,
    'bloglist_test',
    'Tests must use the bloglist_test database'
  )
})

beforeEach(async () => {
  await Blog.deleteMany({})
  await Blog.insertMany(helper.initialBlogs)
})

test('blogs are returned as JSON', async () => {
  await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)
})

test('all blogs are returned', async () => {
  const response = await api.get('/api/blogs')

  assert.strictEqual(
    response.body.length,
    helper.initialBlogs.length
  )
})

test('blog identifier is named id', async () => {
  const response = await api.get('/api/blogs')

  response.body.forEach(blog => {
    assert.ok(blog.id)
    assert.strictEqual(blog._id, undefined)
  })
})


test('a valid blog can be added', async () => {
  const newBlog = {
    title: 'Learning Full Stack Development',
    author: 'Sonia',
    url: 'https://example.com/fullstack',
    likes: 20
  }

  await api
    .post('/api/blogs')
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(
    blogsAtEnd.length,
    helper.initialBlogs.length + 1
  )

  const savedBlog = blogsAtEnd.find(
    blog => blog.title === newBlog.title
  )

  assert.ok(savedBlog)

  assert.strictEqual(savedBlog.title, newBlog.title)
  assert.strictEqual(savedBlog.author, newBlog.author)
  assert.strictEqual(savedBlog.url, newBlog.url)
  assert.strictEqual(savedBlog.likes, newBlog.likes)
})

test('likes default to zero when missing', async () => {
  const newBlog = {
    title: 'Learning JavaScript',
    author: 'Test Author',
    url: 'https://example.com/javascript'
  }

  const response = await api
    .post('/api/blogs')
    .send(newBlog)
    .expect(201)

  assert.strictEqual(response.body.likes, 0)

  const savedBlog = await Blog.findById(response.body.id)

  assert.strictEqual(savedBlog.likes, 0)
})

test('blog without title is not added', async () => {
  const newBlog = {
    author: 'Test Author',
    url: 'https://example.com/blog',
    likes: 5
  }

  await api
    .post('/api/blogs')
    .send(newBlog)
    .expect(400)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(
    blogsAtEnd.length,
    helper.initialBlogs.length
  )
})

test('blog without url is not added', async () => {
  const newBlog = {
    title: 'Blog Without URL',
    author: 'Test Author',
    likes: 5
  }

  await api
    .post('/api/blogs')
    .send(newBlog)
    .expect(400)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(
    blogsAtEnd.length,
    helper.initialBlogs.length
  )
})


after(async () => {
  await mongoose.connection.close()
})
