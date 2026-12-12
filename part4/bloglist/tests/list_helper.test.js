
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

describe('favorite blog', () => {
  test('of empty list is null', () => {
    const result = listHelper.favoriteBlog([])
    assert.strictEqual(result, null)
  })

  test('of a list with one blog is that blog', () => {
    const result = listHelper.favoriteBlog([blogs[0]])

    assert.deepStrictEqual(result, blogs[0])
  })

  test('returns the blog with the most likes', () => {
    const result = listHelper.favoriteBlog(blogs)

    assert.deepStrictEqual(result, blogs[2])
  })

  test('returns one favorite when likes are tied', () => {
    const tiedBlogs = [
      { title: 'Blog A', likes: 10 },
      { title: 'Blog B', likes: 10 }
    ]

    const result = listHelper.favoriteBlog(tiedBlogs)

    assert.deepStrictEqual(result, tiedBlogs[0])
  })
})

describe('most blogs', () => {
  test('of empty list is null', () => {
    const result = listHelper.mostBlogs([])

    assert.strictEqual(result, null)
  })

  test('of a list with one blog', () => {
    const result = listHelper.mostBlogs([blogs[0]])

    assert.deepStrictEqual(result, {
      author: 'Michael Chan',
      blogs: 1
    })
  })

  test('returns the author with the most blogs', () => {
    const result = listHelper.mostBlogs(blogs)

    assert.deepStrictEqual(result, {
      author: 'Robert C. Martin',
      blogs: 3
    })
  })

  test('returns one author when blog counts are tied', () => {
    const tiedBlogs = [
      { author: 'Author A', likes: 5 },
      { author: 'Author B', likes: 10 }
    ]

    const result = listHelper.mostBlogs(tiedBlogs)

    assert.strictEqual(result.blogs, 1)

    assert.ok(
      ['Author A', 'Author B'].includes(result.author)
    )
  })
})

describe('most likes', () => {
  test('of empty list is null', () => {
    const result = listHelper.mostLikes([])

    assert.strictEqual(result, null)
  })

  test('of a list with one blog', () => {
    const result = listHelper.mostLikes([blogs[0]])

    assert.deepStrictEqual(result, {
      author: 'Michael Chan',
      likes: 7
    })
  })

  test('returns the author with the most total likes', () => {
    const result = listHelper.mostLikes(blogs)

    assert.deepStrictEqual(result, {
      author: 'Edsger W. Dijkstra',
      likes: 17
    })
  })

  test('returns one author when total likes are tied', () => {
    const tiedBlogs = [
      { author: 'Author A', likes: 5 },
      { author: 'Author A', likes: 5 },
      { author: 'Author B', likes: 10 }
    ]

    const result = listHelper.mostLikes(tiedBlogs)

    assert.strictEqual(result.likes, 10)

    assert.ok(
      ['Author A', 'Author B'].includes(result.author)
    )
  })
})