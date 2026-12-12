
const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

const blogs = [
  {
    title: 'React Patterns',
    author: 'Michael Chan',
    url: 'https://example.com/react-patterns',
    likes: 7
  },
  {
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://example.com/goto',
    likes: 5
  },
  {
    title: 'Canonical String Reduction',
    author: 'Edsger W. Dijkstra',
    url: 'https://example.com/string-reduction',
    likes: 12
  },
  {
    title: 'First Class Tests',
    author: 'Robert C. Martin',
    url: 'https://example.com/first-class-tests',
    likes: 10
  },
  {
    title: 'TDD Harms Architecture',
    author: 'Robert C. Martin',
    url: 'https://example.com/tdd',
    likes: 0
  },
  {
    title: 'Type Wars',
    author: 'Robert C. Martin',
    url: 'https://example.com/type-wars',
    likes: 2
  }
]

test('dummy returns one', () => {
  const result = listHelper.dummy([])
  assert.strictEqual(result, 1)
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    const result = listHelper.totalLikes([])
    assert.strictEqual(result, 0)
  })

  test('when list has only one blog', () => {
    const result = listHelper.totalLikes([blogs[0]])
    assert.strictEqual(result, 7)
  })

  test('of a bigger list is calculated correctly', () => {
    const result = listHelper.totalLikes(blogs)
    assert.strictEqual(result, 36)
  })
})
