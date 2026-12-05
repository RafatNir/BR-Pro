import { startTransition } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Clear the user and go Home in ONE update, so the protected page we are
  // leaving does not redirect to Sign In in between.
  const handleSignOut = () => {
    startTransition(() => {
      navigate("/");
      logout();
    });
  };

  // NavLink adds the "active" class to the link for the current page.
  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <img src="/logo.png" alt="BR Pro logo" />
        <span>BR Pro</span>
      </Link>

      <nav aria-label="Main navigation">
        <NavLink to="/" end>
          Home
        </NavLink>

        {user ? (
          <>
            <NavLink to="/registrations">Registrations</NavLink>
            <NavLink to="/profile">My Profile</NavLink>
            <button type="button" className="link-button" onClick={handleSignOut}>
              Sign Out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/register">Sign Up</NavLink>
            <NavLink to="/login">Sign In</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
