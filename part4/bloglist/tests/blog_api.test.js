
const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

let token

before(async () => {
  await app.databaseConnection

  assert.strictEqual(
    mongoose.connection.name,
    'bloglist_test'
  )

  assert.ok(process.env.SECRET)

  await User.init()
})

beforeEach(async () => {
  assert.strictEqual(
    mongoose.connection.name,
    'bloglist_test'
  )

  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash(
    'testPassword',
    10
  )

  const user = await new User({
    username: 'testuser',
    name: 'Test User',
    passwordHash
  }).save()

  const blogs = await Blog.insertMany(
    helper.initialBlogs.map(blog => ({
      ...blog,
      user: user._id
    }))
  )

  user.blogs = blogs.map(blog => blog._id)

  await user.save()

  token = jwt.sign(
    {
      username: user.username,
      id: user._id.toString()
    },
    process.env.SECRET,
    { expiresIn: '1h' }
  )
})

// Test 1
test('blogs are returned as JSON', async () => {
  await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)
})

// Test 2
test('all blogs are returned', async () => {
  const response = await api.get('/api/blogs')

  assert.strictEqual(
    response.body.length,
    helper.initialBlogs.length
  )
})

// Test 3
test('blog identifier is named id', async () => {
  const response = await api.get('/api/blogs')

  response.body.forEach(blog => {
    assert.ok(blog.id)
    assert.strictEqual(blog._id, undefined)
  })
})

// Test 4
test('a valid blog can be added', async () => {
  const newBlog = {
    title: 'Learning Full Stack Development',
    author: 'Sonia',
    url: 'https://example.com/fullstack',
    likes: 20
  }

  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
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

  const user = await User.findOne({
    username: 'testuser'
  })

  assert.strictEqual(
    savedBlog.user.toString(),
    user._id.toString()
  )

  assert.ok(
    user.blogs.some(
      id => id.toString() === savedBlog.id
    )
  )
})

// Test 5
test('likes default to zero when missing', async () => {
  const newBlog = {
    title: 'Learning JavaScript',
    author: 'Test Author',
    url: 'https://example.com/javascript'
  }

  const response = await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send(newBlog)
    .expect(201)

  assert.strictEqual(response.body.likes, 0)

  const savedBlog = await Blog.findById(
    response.body.id
  )

  assert.strictEqual(savedBlog.likes, 0)
})

// Test 6
test('blog without title is not added', async () => {
  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send({
      author: 'Test Author',
      url: 'https://example.com/blog',
      likes: 5
    })
    .expect(400)

  assert.strictEqual(
    await Blog.countDocuments({}),
    helper.initialBlogs.length
  )
})

// Test 7
test('blog without url is not added', async () => {
  await api
    .post('/api/blogs')
    .set('Authorization', `Bearer ${token}`)
    .send({
      title: 'Blog Without URL',
      author: 'Test Author',
      likes: 5
    })
    .expect(400)

  assert.strictEqual(
    await Blog.countDocuments({}),
    helper.initialBlogs.length
  )
})

// Test 8
test('a blog can be deleted by its creator', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const blogToDelete = blogsAtStart[0]

  await api
    .delete(`/api/blogs/${blogToDelete.id}`)
    .set('Authorization', `Bearer ${token}`)
    .expect(204)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(
    blogsAtEnd.length,
    blogsAtStart.length - 1
  )

  assert.ok(
    !blogsAtEnd.some(
      blog => blog.id === blogToDelete.id
    )
  )

  const user = await User.findOne({
    username: 'testuser'
  })

  assert.ok(
    !user.blogs.some(
      id => id.toString() === blogToDelete.id
    )
  )
})

// Test 9
test('deleting a nonexistent blog returns 404', async () => {
  const nonexistentId =
    new mongoose.Types.ObjectId().toString()

  await api
    .delete(`/api/blogs/${nonexistentId}`)
    .set('Authorization', `Bearer ${token}`)
    .expect(404)

  assert.strictEqual(
    await Blog.countDocuments({}),
    helper.initialBlogs.length
  )
})

// Test 10
test('the likes of a blog can be updated', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const blogToUpdate = blogsAtStart[0]
  const updatedLikes = blogToUpdate.likes + 1

  const response = await api
    .put(`/api/blogs/${blogToUpdate.id}`)
    .send({ likes: updatedLikes })
    .expect(200)
    .expect('Content-Type', /application\/json/)

  assert.strictEqual(
    response.body.likes,
    updatedLikes
  )

  const updatedBlog = await Blog.findById(
    blogToUpdate.id
  )

  assert.strictEqual(updatedBlog.likes, updatedLikes)
  assert.strictEqual(updatedBlog.title, blogToUpdate.title)
  assert.strictEqual(updatedBlog.author, blogToUpdate.author)
  assert.strictEqual(updatedBlog.url, blogToUpdate.url)

  assert.strictEqual(
    await Blog.countDocuments({}),
    blogsAtStart.length
  )
})

// Test 11
test('blog information can be updated', async () => {
  const blogsAtStart = await helper.blogsInDb()
  const blogToUpdate = blogsAtStart[0]

  const updatedData = {
    title: 'Advanced React Development',
    author: 'Sonia',
    url: 'https://example.com/advanced-react',
    likes: 25
  }

  await api
    .put(`/api/blogs/${blogToUpdate.id}`)
    .send(updatedData)
    .expect(200)

  const updatedBlog = await Blog.findById(
    blogToUpdate.id
  )

  assert.strictEqual(updatedBlog.title, updatedData.title)
  assert.strictEqual(updatedBlog.author, updatedData.author)
  assert.strictEqual(updatedBlog.url, updatedData.url)
  assert.strictEqual(updatedBlog.likes, updatedData.likes)
})

// Test 12
test('updating a nonexistent blog returns 404', async () => {
  const nonexistentId =
    new mongoose.Types.ObjectId().toString()

  await api
    .put(`/api/blogs/${nonexistentId}`)
    .send({ likes: 20 })
    .expect(404)
})

// Exercise 4.23
// Test 13
test('creating a blog without a token returns 401', async () => {
  const newBlog = {
    title: 'Unauthorized Blog',
    author: 'Test Author',
    url: 'https://example.com/unauthorized',
    likes: 5
  }

  await api
    .post('/api/blogs')
    .send(newBlog)
    .expect(401)

  assert.strictEqual(
    await Blog.countDocuments({}),
    helper.initialBlogs.length
  )
})

// Test 14
test('creating a blog with an invalid token returns 401', async () => {
  await api
    .post('/api/blogs')
    .set('Authorization', 'Bearer invalidtoken')
    .send({
      title: 'Invalid Token Blog',
      author: 'Test Author',
      url: 'https://example.com/invalid',
      likes: 5
    })
    .expect(401)

  assert.strictEqual(
    await Blog.countDocuments({}),
    helper.initialBlogs.length
  )
})

// Test 15
test('deleting a blog without a token returns 401', async () => {
  const blogs = await helper.blogsInDb()

  await api
    .delete(`/api/blogs/${blogs[0].id}`)
    .expect(401)

  assert.strictEqual(
    await Blog.countDocuments({}),
    helper.initialBlogs.length
  )
})

// Test 16
test('another user cannot delete a blog', async () => {
  const passwordHash = await bcrypt.hash(
    'anotherPassword',
    10
  )

  const anotherUser = await new User({
    username: 'anotheruser',
    name: 'Another User',
    passwordHash
  }).save()

  const anotherToken = jwt.sign(
    {
      username: anotherUser.username,
      id: anotherUser._id.toString()
    },
    process.env.SECRET,
    { expiresIn: '1h' }
  )

  const blogs = await helper.blogsInDb()

  await api
    .delete(`/api/blogs/${blogs[0].id}`)
    .set('Authorization', `Bearer ${anotherToken}`)
    .expect(403)

  assert.strictEqual(
    await Blog.countDocuments({}),
    helper.initialBlogs.length
  )
})

after(async () => {
  await mongoose.connection.close()
})
