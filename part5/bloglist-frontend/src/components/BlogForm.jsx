
import { useState } from 'react'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = async event => {
    event.preventDefault()

    const success = await createBlog({
      title,
      author,
      url
    })

    if (success) {
      setTitle('')
      setAuthor('')
      setUrl('')
    }
  }

  return (
    <div>
      <h2>Create new blog</h2>

      <form onSubmit={addBlog}>
        <div>
          <label>
            Title:
            <input
              value={title}
              onChange={({ target }) =>
                setTitle(target.value)
              }
            />
          </label>
        </div>

        <div>
          <label>
            Author:
            <input
              value={author}
              onChange={({ target }) =>
                setAuthor(target.value)
              }
            />
          </label>
        </div>

        <div>
          <label>
            URL:
            <input
              value={url}
              onChange={({ target }) =>
                setUrl(target.value)
              }
            />
          </label>
        </div>

        <button type="submit">
          Create
        </button>
      </form>
    </div>
  )
}

export default BlogForm
