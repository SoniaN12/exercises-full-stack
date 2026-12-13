
import { test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BlogForm from './BlogForm'

// Exercise 5.16
test('calls the event handler with correct blog details', async () => {
  const mockCreateBlog = vi.fn().mockResolvedValue(true)
  const interaction = userEvent.setup()

  render(
    <BlogForm createBlog={mockCreateBlog} />
  )

  const titleInput = screen.getByLabelText(/Title/i)
  const authorInput = screen.getByLabelText(/Author/i)
  const urlInput = screen.getByLabelText(/URL/i)

  const createButton = screen.getByRole('button', {
    name: 'Create'
  })

  await interaction.type(
    titleInput,
    'Learning Full Stack Development'
  )

  await interaction.type(
    authorInput,
    'Sonia'
  )

  await interaction.type(
    urlInput,
    'https://fullstackopen.com'
  )

  await interaction.click(createButton)

  expect(mockCreateBlog).toHaveBeenCalledTimes(1)

  expect(mockCreateBlog).toHaveBeenCalledWith({
    title: 'Learning Full Stack Development',
    author: 'Sonia',
    url: 'https://fullstackopen.com'
  })
})
