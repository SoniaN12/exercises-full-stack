
import { useState } from 'react'

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async event => {
    event.preventDefault()

    await login({ username, password })
  }

  return (
    <div>
      <h2>Log in to application</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Username:
            <input
              value={username}
              onChange={event =>
                setUsername(event.target.value)
              }
            />
          </label>
        </div>

        <div>
          <label>
            Password:
            <input
              type="password"
              value={password}
              onChange={event =>
                setPassword(event.target.value)
              }
            />
          </label>
        </div>

        <button type="submit">Login</button>
      </form>
    </div>
  )
}

export default LoginForm
