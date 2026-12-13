
const { test, expect } = require('@playwright/test')

const backendUrl = 'http://localhost:3003'

const testUser = {
  username: 'sonia',
  name: 'Sonia',
  password: 'testPassword123'
}

const loginWith = async (page, username, password) => {
  await page.getByRole('link', {
    name: 'Login',
    exact: true
  }).click()

  await page.getByLabel('Username:').fill(username)

  await page.getByLabel('Password:').fill(password)

  await page.getByRole('button', {
    name: 'Login',
    exact: true
  }).click()
}

const createBlog = async (page, title, author, url) => {
  await page.getByRole('link', {
    name: 'Create new blog',
    exact: true
  }).click()

  await page.getByLabel('Title:').fill(title)

  await page.getByLabel('Author:').fill(author)

  await page.getByLabel('URL:').fill(url)

  await page.getByRole('button', {
    name: 'Create',
    exact: true
  }).click()

  await expect(page).toHaveURL(
    'http://localhost:5173/'
  )

  await expect(
    page.getByRole('link', {
      name: `${title} ${author}`,
      exact: true
    })
  ).toBeVisible()
}

test.describe('Routed blog application', () => {
  test.beforeEach(async ({ page, request }) => {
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

    await page.goto('http://localhost:5173/')
  })

  test('login succeeds with correct credentials', async ({ page }) => {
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
        name: 'Logout'
      })
    ).toBeVisible()

    await expect(page).toHaveURL(
      'http://localhost:5173/'
    )
  })

  test('login fails with incorrect credentials', async ({ page }) => {
    await loginWith(
      page,
      testUser.username,
      'wrongPassword'
    )

    const notification =
      page.locator('.notification.error')

    await expect(notification).toBeVisible()

    await expect(notification).toContainText(
      'Invalid username or password'
    )

    await expect(
      page.getByRole('button', {
        name: 'Logout'
      })
    ).toHaveCount(0)

    await expect(page).toHaveURL(
      'http://localhost:5173/login'
    )
  })

  test.describe('When logged in', () => {
    test.beforeEach(async ({ page }) => {
      await loginWith(
        page,
        testUser.username,
        testUser.password
      )

      await expect(
        page.getByText('Sonia logged in')
      ).toBeVisible()
    })

    test('a logged-in user can create a blog', async ({ page }) => {
      await createBlog(
        page,
        'Learning Full Stack Development',
        'Sonia',
        'https://fullstackopen.com'
      )

      await page.getByRole('link', {
        name: 'Learning Full Stack Development Sonia',
        exact: true
      }).click()

      await expect(
        page.getByRole('heading', {
          name: 'Learning Full Stack Development'
        })
      ).toBeVisible()

      await expect(
        page.getByText('Author: Sonia')
      ).toBeVisible()
    })

    test('a logged-in user can like a blog', async ({ page }) => {
      await createBlog(
        page,
        'Learning React',
        'Sonia',
        'https://react.dev'
      )

      await page.getByRole('link', {
        name: 'Learning React Sonia',
        exact: true
      }).click()

      await expect(
        page.getByText('Likes: 0', {
          exact: true
        })
      ).toBeVisible()

      await page.getByRole('button', {
        name: 'Like',
        exact: true
      }).click()

      await expect(
        page.getByText('Likes: 1', {
          exact: true
        })
      ).toBeVisible()

      await page.reload()

      await expect(
        page.getByText('Likes: 1', {
          exact: true
        })
      ).toBeVisible()
    })

    test('a logged-in user can delete a blog', async ({ page }) => {
      await createBlog(
        page,
        'Blog to be deleted',
        'Sonia',
        'https://example.com'
      )

      await page.getByRole('link', {
        name: 'Blog to be deleted Sonia',
        exact: true
      }).click()

      page.once('dialog', async dialog => {
        await dialog.accept()
      })

      await page.getByRole('button', {
        name: 'Remove',
        exact: true
      }).click()

      await expect(page).toHaveURL(
        'http://localhost:5173/'
      )

      await expect(
        page.getByRole('link', {
          name: 'Blog to be deleted Sonia',
          exact: true
        })
      ).toHaveCount(0)
    })
  })
})
