
const { test, before, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')

const app = require('../app')
const User = require('../models/user')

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

  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('testPassword', 10)

  const user = new User({
    username: 'root',
    name: 'Root User',
    passwordHash
  })

  await user.save()
})

// Test 1: Create a valid user
test('a valid user can be created', async () => {
  const newUser = {
    username: 'sonia',
    name: 'Sonia',
    password: 'testPassword123'
  }

  const response = await api
    .post('/api/users')
    .send(newUser)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  assert.strictEqual(response.body.username, 'sonia')
  assert.strictEqual(response.body.passwordHash, undefined)
  assert.strictEqual(response.body.password, undefined)

  const users = await User.find({})

  assert.strictEqual(users.length, 2)

  const savedUser = await User.findOne({
    username: 'sonia'
  })

  assert.ok(
    await bcrypt.compare(
      newUser.password,
      savedUser.passwordHash
    )
  )
})

// Test 2: Short username
test('username shorter than 3 characters is rejected', async () => {
  const response = await api
    .post('/api/users')
    .send({
      username: 'ab',
      name: 'Test User',
      password: 'password123'
    })
    .expect(400)

  assert.match(response.body.error, /username/i)
  assert.strictEqual(await User.countDocuments({}), 1)
})

// Test 3: Missing username
test('missing username is rejected', async () => {
  const response = await api
    .post('/api/users')
    .send({
      name: 'Test User',
      password: 'password123'
    })
    .expect(400)

  assert.match(response.body.error, /username/i)
  assert.strictEqual(await User.countDocuments({}), 1)
})

// Test 4: Short password
test('password shorter than 3 characters is rejected', async () => {
  const response = await api
    .post('/api/users')
    .send({
      username: 'testuser',
      name: 'Test User',
      password: 'ab'
    })
    .expect(400)

  assert.match(response.body.error, /password/i)
  assert.strictEqual(await User.countDocuments({}), 1)
})

// Test 5: Missing password
test('missing password is rejected', async () => {
  const response = await api
    .post('/api/users')
    .send({
      username: 'testuser',
      name: 'Test User'
    })
    .expect(400)

  assert.match(response.body.error, /password/i)
  assert.strictEqual(await User.countDocuments({}), 1)
})

// Test 6: Duplicate username
test('duplicate username is rejected', async () => {
  const response = await api
    .post('/api/users')
    .send({
      username: 'root',
      name: 'Another User',
      password: 'password123'
    })
    .expect(400)

  assert.match(response.body.error, /unique/i)
  assert.strictEqual(await User.countDocuments({}), 1)
})

after(async () => {
  await mongoose.connection.close()
})
