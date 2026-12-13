
import { Link } from 'react-router-dom'

const Navigation = ({ user, logout }) => {
  return (
    <nav className="navigation">
      <Link to="/">Blogs</Link>

      {user ? (
        <>
          <Link to="/create">Create new blog</Link>

          <span>
            {user.name || user.username} logged in
          </span>

          <button onClick={logout}>
            Logout
          </button>
        </>
      ) : (
        <Link to="/login">Login</Link>
      )}
    </nav>
  )
}

export default Navigation
