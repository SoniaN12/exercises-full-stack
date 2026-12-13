
import { test, expect, vi, describe } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

const blog = {
  id: '1',
  title: 'Learning React',
  author: 'Sonia',
  url: 'https://react.dev',
  likes: 5,
  user: {
    id: '123',
    username: 'sonia',
    name: 'Sonia'
  }
}

const user = {
  username: 'sonia',
  name: 'Sonia'
}

describe('Blog component', () => {

  // Exercise 5.13
  test('renders title and author but hides URL and likes', () => {
    render(
      <Blog
        blog={blog}
        user={user}
        likeBlog={vi.fn()}
        removeBlog={vi.fn()}
      />
    )

    expect(
      screen.getByText('Learning React Sonia')
    ).toBeVisible()

    expect(
      screen.queryByText('https://react.dev')
    ).not.toBeInTheDocument()

    expect(
      screen.queryByText(/Likes: 5/i)
    ).not.toBeInTheDocument()
  })

  // Exercise 5.14
  test('shows URL and likes when View is clicked', async () => {
    const interaction = userEvent.setup()

    render(
      <Blog
        blog={blog}
        user={user}
        likeBlog={vi.fn()}
        removeBlog={vi.fn()}
      />
    )

    const viewButton = screen.getByRole('button', {
      name: 'View'
    })

    await interaction.click(viewButton)

    expect(
      screen.getByText('https://react.dev')
    ).toBeVisible()

    expect(
      screen.getByText(/Likes: 5/i)
    ).toBeVisible()
  })

  // Exercise 5.15
  test('calls the like handler twice when clicked twice', async () => {
    const mockHandler = vi.fn().mockResolvedValue(undefined)
    const interaction = userEvent.setup()

    render(
      <Blog
        blog={blog}
        user={user}
        likeBlog={mockHandler}
        removeBlog={vi.fn()}
      />
    )

    const viewButton = screen.getByRole('button', {
      name: 'View'
    })

    await interaction.click(viewButton)

    const likeButton = screen.getByRole('button', {
      name: 'Like'
    })

    await interaction.click(likeButton)
    await interaction.click(likeButton)

    expect(mockHandler).toHaveBeenCalledTimes(2)
  })
})
