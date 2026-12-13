
const {
  test,
  expect,
  beforeEach,
  describe
} = require('@playwright/test')

const backendUrl = 'http://localhost:3003'

// Test user
const testUser = {
  username: 'sonia',
  name: 'Sonia',
  password: 'testPassword123'
}

// Second test user
const secondUser = {
  username: 'anotheruser',
  name: 'Another User',
  password: 'anotherPassword123'
}

// Helper function for logging in
const loginWith = async (page, username, password) => {
  await page.getByLabel('Username').fill(username)

  await page.getByLabel('Password').fill(password)

  await page.getByRole('button', {
    name: 'Login',
    exact: true
  }).click()
}

// Helper function for creating blogs
const createBlog = async (page, title, author, url) => {
  await page.getByRole('button', {
    name: 'Create new blog',
    exact: true
  }).click()

  await page.getByLabel('Title').fill(title)

  await page.getByLabel('Author').fill(author)

  await page.getByLabel('URL').fill(url)

  await page.getByRole('button', {
    name: 'Create',
    exact: true
  }).click()

  const blog = page.locator('.blog').filter({
    hasText: title
  })

  await expect(blog).toBeVisible()

  return blog
}

// Helper function for adding likes
const addLikes = async (blog, numberOfLikes) => {
  await blog.getByRole('button', {
    name: 'View',
    exact: true
  }).click()

  for (let i = 0; i < numberOfLikes; i++) {
    await blog.getByRole('button', {
      name: 'Like',
      exact: true
    }).click()

    await expect(
      blog.getByText(`Likes: ${i + 1}`, {
        exact: true
      })
    ).toBeVisible()
  }
}

describe('Blog app', () => {

  // Reset database and create users
  beforeEach(async ({ page, request }) => {
    const resetResponse = await request.post(
      `${backendUrl}/api/testing/reset`
    )

    expect(resetResponse.status()).toBe(204)

    const userResponse = await request.post(
      `${backendUrl}/api/users`,
      {
        data: testUser
      }
    )

    expect(userResponse.status()).toBe(201)

    const secondUserResponse = await request.post(
      `${backendUrl}/api/users`,
      {
        data: secondUser
      }
    )

    expect(secondUserResponse.status()).toBe(201)

    await page.goto('http://localhost:5173')
  })

  // Exercise 5.17
  test('Login form is shown', async ({ page }) => {
    await expect(
      page.getByRole('heading', {
        name: 'Log in to application'
      })
    ).toBeVisible()

    await expect(
      page.getByLabel('Username')
    ).toBeVisible()

    await expect(
      page.getByLabel('Password')
    ).toBeVisible()

    await expect(
      page.getByRole('button', {
        name: 'Login',
        exact: true
      })
    ).toBeVisible()
  })

  describe('Login', () => {

    // Exercise 5.18: Successful login
    test('succeeds with correct credentials', async ({ page }) => {
      await loginWith(
        page,
        testUser.username,
        testUser.password
      )

      await expect(
        page.getByText('Sonia logged in')
      ).toBeVisible()

      await expect(
        page.getByRole('button', {
          name: 'Logout',
          exact: true
        })
      ).toBeVisible()
    })

    // Exercise 5.18: Failed login
    test('fails with wrong credentials', async ({ page }) => {
      await loginWith(
        page,
        testUser.username,
        'incorrectPassword'
      )

      const notification = page.locator(
        '.notification.error'
      )

      await expect(notification).toBeVisible()

      await expect(notification).toContainText(
        'Invalid username or password'
      )

      await expect(
        page.getByRole('button', {
          name: 'Login',
          exact: true
        })
      ).toBeVisible()

      await expect(
        page.getByRole('button', {
          name: 'Logout',
          exact: true
        })
      ).not.toBeVisible()
    })
  })

  describe('When logged in', () => {

    beforeEach(async ({ page }) => {
      await loginWith(
        page,
        testUser.username,
        testUser.password
      )

      await expect(
        page.getByText('Sonia logged in')
      ).toBeVisible()
    })

    // Exercise 5.19
    test('a new blog can be created', async ({ page }) => {
      const blog = await createBlog(
        page,
        'Learning Full Stack Development',
        'Sonia',
        'https://fullstackopen.com'
      )

      await expect(blog).toContainText(
        'Learning Full Stack Development'
      )

      await expect(blog).toContainText('Sonia')
    })

    // Exercise 5.20
    test('a blog can be liked', async ({ page }) => {
      const blog = await createBlog(
        page,
        'Learning React',
        'Sonia',
        'https://react.dev'
      )

      await blog.getByRole('button', {
        name: 'View',
        exact: true
      }).click()

      await expect(
        blog.getByText('Likes: 0', {
          exact: true
        })
      ).toBeVisible()

      await blog.getByRole('button', {
        name: 'Like',
        exact: true
      }).click()

      await expect(
        blog.getByText('Likes: 1', {
          exact: true
        })
      ).toBeVisible()
    })

    // Exercise 5.21
    test('the creator can delete a blog', async ({ page }) => {
      const blog = await createBlog(
        page,
        'Blog to be deleted',
        'Sonia',
        'https://example.com/delete'
      )

      await blog.getByRole('button', {
        name: 'View',
        exact: true
      }).click()

      // Accept the confirmation dialog
      page.once('dialog', async dialog => {
        await dialog.accept()
      })

      await blog.getByRole('button', {
        name: 'Remove',
        exact: true
      }).click()

      await expect(blog).toHaveCount(0)
    })

    // Exercise 5.22
    test('only the creator sees the delete button', async ({ page }) => {
      const blog = await createBlog(
        page,
        'Private ownership blog',
        'Sonia',
        'https://example.com/ownership'
      )

      await blog.getByRole('button', {
        name: 'View',
        exact: true
      }).click()

      await expect(
        blog.getByRole('button', {
          name: 'Remove',
          exact: true
        })
      ).toBeVisible()

      // Log out as the creator
      await page.getByRole('button', {
        name: 'Logout',
        exact: true
      }).click()

      // Log in as another user
      await loginWith(
        page,
        secondUser.username,
        secondUser.password
      )

      await expect(
        page.getByText('Another User logged in')
      ).toBeVisible()

      const sameBlog = page.locator('.blog').filter({
        hasText: 'Private ownership blog'
      })

      await expect(sameBlog).toBeVisible()

      await sameBlog.getByRole('button', {
        name: 'View',
        exact: true
      }).click()

      await expect(
        sameBlog.getByRole('button', {
          name: 'Remove',
          exact: true
        })
      ).toHaveCount(0)
    })

    // Exercise 5.23
    test('blogs are ordered according to likes', async ({ page }) => {
      const firstBlog = await createBlog(
        page,
        'Learning React',
        'Sonia',
        'https://react.dev'
      )

      const secondBlog = await createBlog(
        page,
        'Understanding Express',
        'Sonia',
        'https://expressjs.com'
      )

      const thirdBlog = await createBlog(
        page,
        'MongoDB Guide',
        'Sonia',
        'https://mongodb.com'
      )

      // Assign different numbers of likes
      await addLikes(firstBlog, 1)
      await addLikes(secondBlog, 5)
      await addLikes(thirdBlog, 3)

      const blogs = page.locator('.blog')

      await expect(blogs).toHaveCount(3)

      // Verify descending order
      await expect(
        blogs.nth(0)
      ).toContainText('Understanding Express')

      await expect(
        blogs.nth(1)
      ).toContainText('MongoDB Guide')

      await expect(
        blogs.nth(2)
      ).toContainText('Learning React')

      // Verify the number of likes
      await expect(
        blogs.nth(0)
      ).toContainText('Likes: 5')

      await expect(
        blogs.nth(1)
      ).toContainText('Likes: 3')

      await expect(
        blogs.nth(2)
      ).toContainText('Likes: 1')
    })
  })
})
