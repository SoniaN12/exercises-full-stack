
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const loginRouter = require('express').Router()
const User = require('../models/user')

loginRouter.post('/', async (request, response, next) => {
  try {
    const { username, password } = request.body || {}

    if (
      typeof username !== 'string' ||
      typeof password !== 'string'
    ) {
      return response.status(401).json({
        error: 'Invalid username or password'
      })
    }

    const user = await User.findOne({ username })

    const passwordCorrect = user
      ? await bcrypt.compare(password, user.passwordHash)
      : false

    if (!user || !passwordCorrect) {
      return response.status(401).json({
        error: 'Invalid username or password'
      })
    }

    const userForToken = {
      username: user.username,
      id: user._id.toString()
    }

    const token = jwt.sign(
      userForToken,
      process.env.SECRET,
      { expiresIn: '1h' }
    )

    response.status(200).json({
      token,
      username: user.username,
      name: user.name
    })
  } catch (error) {
    next(error)
  }
})

module.exports = loginRouter
