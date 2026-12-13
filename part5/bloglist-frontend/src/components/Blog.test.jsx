
import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('Single blog view', () => {
  const blog = {
    id: '123',
    title: 'Learning React',
    author: 'Sonia',
    url: 'https://react.dev',
    likes: 5,
    user: {
      id: '456',
      username: 'sonia',
      name: 'Sonia'
    }
  }

  const creator = {
    username: 'sonia',
    name: 'Sonia'
  }

  const anotherUser = {
    username: 'anotheruser',
    name: 'Another User'
  }

  test('unauthenticated users see blog information but no buttons', () => {
    render(
      <Blog
        blog={blog}
        user={null}
        likeBlog={vi.fn()}
        removeBlog={vi.fn()}
      />
    )

    expect(
      screen.getByText('Learning React')
    ).toBeVisible()

    expect(
      screen.getByText('Author: Sonia')
    ).toBeVisible()

    expect(
      screen.getByText('https://react.dev')
    ).toBeVisible()

    expect(
      screen.getByText('Likes: 5')
    ).toBeVisible()

    expect(
      screen.queryByRole('button', { name: 'Like' })
    ).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', { name: 'Remove' })
    ).not.toBeInTheDocument()
  })

  test('authenticated non-creators only see the like button', () => {
    render(
      <Blog
        blog={blog}
        user={anotherUser}
        likeBlog={vi.fn()}
        removeBlog={vi.fn()}
      />
    )

    expect(
      screen.getByRole('button', { name: 'Like' })
    ).toBeVisible()

    expect(
      screen.queryByRole('button', { name: 'Remove' })
    ).not.toBeInTheDocument()
  })

  test('the creator sees both like and remove buttons', () => {
    render(
      <Blog
        blog={blog}
        user={creator}
        likeBlog={vi.fn()}
        removeBlog={vi.fn()}
      />
    )

    expect(
      screen.getByRole('button', { name: 'Like' })
    ).toBeVisible()

    expect(
      screen.getByRole('button', { name: 'Remove' })
    ).toBeVisible()
  })

  test('clicking like twice calls the event handler twice', async () => {
    const mockHandler =
      vi.fn().mockResolvedValue(undefined)

    const user = userEvent.setup()

    render(
      <Blog
        blog={blog}
        user={creator}
        likeBlog={mockHandler}
        removeBlog={vi.fn()}
      />
    )

    const button = screen.getByRole('button', {
      name: 'Like'
    })

    await user.click(button)
    await user.click(button)

    expect(mockHandler).toHaveBeenCalledTimes(2)
  })
})
