
const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')

const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')
const helper = require('./test_helper')

const api = supertest(app)

before(async () => {
  await app.databaseConnection

  assert.strictEqual(
    mongoose.connection.name,
    'bloglist_test'
  )

  await User.init()
})

beforeEach(async () => {
  assert.strictEqual(
    mongoose.connection.name,
    'bloglist_test'
  )

  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('testPassword', 10)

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
})

// Exercise 4.8
// Test 1: Blogs are returned as JSON
test('blogs are returned as JSON', async () => {
  await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)
})

// Test 2: All blogs are returned
test('all blogs are returned', async () => {
  const response = await api.get('/api/blogs')

  assert.strictEqual(
    response.body.length,
    helper.initialBlogs.length
  )
})

// Exercise 4.9
// Test 3: Blog identifier
test('blog identifier is named id', async () => {
  const response = await api.get('/api/blogs')

  response.body.forEach(blog => {
    assert.ok(blog.id)
    assert.strictEqual(blog._id, undefined)
  })
})

// Exercise 4.10
// Test 4: Create a valid blog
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

  // Exercise 4.17: Verify the creator relationship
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

// Exercise 4.11
// Test 5: Default likes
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

  const savedBlog = await Blog.findById(
    response.body.id
  )

  assert.strictEqual(savedBlog.likes, 0)
})

// Exercise 4.12
// Test 6: Missing title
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

// Test 7: Missing URL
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

// Exercise 4.13
// Test 8: Delete a blog
test('a blog can be deleted', async () => {
  const blogsAtStart = await helper.blogsInDb()

  const blogToDelete = blogsAtStart[0]

  await api
    .delete(`/api/blogs/${blogToDelete.id}`)
    .expect(204)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(
    blogsAtEnd.length,
    blogsAtStart.length - 1
  )

  const ids = blogsAtEnd.map(blog => blog.id)

  assert.ok(!ids.includes(blogToDelete.id))
})

// Test 9: Delete nonexistent blog
test('deleting a nonexistent blog returns 404', async () => {
  const nonexistentId =
    new mongoose.Types.ObjectId().toString()

  await api
    .delete(`/api/blogs/${nonexistentId}`)
    .expect(404)

  const blogsAtEnd = await helper.blogsInDb()

  assert.strictEqual(
    blogsAtEnd.length,
    helper.initialBlogs.length
  )
})

// Exercise 4.14
// Test 10: Update likes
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

  const blogsAtEnd = await helper.blogsInDb()

  const updatedBlog = blogsAtEnd.find(
    blog => blog.id === blogToUpdate.id
  )

  assert.strictEqual(updatedBlog.likes, updatedLikes)
  assert.strictEqual(updatedBlog.title, blogToUpdate.title)
  assert.strictEqual(updatedBlog.author, blogToUpdate.author)
  assert.strictEqual(updatedBlog.url, blogToUpdate.url)

  assert.strictEqual(
    blogsAtEnd.length,
    blogsAtStart.length
  )
})

// Test 11: Update blog information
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

  const blogsAtEnd = await helper.blogsInDb()

  const updatedBlog = blogsAtEnd.find(
    blog => blog.id === blogToUpdate.id
  )

  assert.strictEqual(updatedBlog.title, updatedData.title)
  assert.strictEqual(updatedBlog.author, updatedData.author)
  assert.strictEqual(updatedBlog.url, updatedData.url)
  assert.strictEqual(updatedBlog.likes, updatedData.likes)
})

// Test 12: Update nonexistent blog
test('updating a nonexistent blog returns 404', async () => {
  const nonexistentId =
    new mongoose.Types.ObjectId().toString()

  await api
    .put(`/api/blogs/${nonexistentId}`)
    .send({ likes: 20 })
    .expect(404)
})

after(async () => {
  await mongoose.connection.close()
})
