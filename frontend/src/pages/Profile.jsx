import { startTransition, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    password: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  // UPDATE: only send the password if the user typed a new one.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const body = { name: form.name, email: form.email };
    if (form.password) body.password = form.password;

    try {
      const updated = await api.updateUser(user._id, body);
      setUser(updated);
      setForm({ ...form, password: "" });
      setMessage("Profile updated.");
    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE
  const handleDelete = async () => {
    if (!window.confirm("Delete your account and all your registrations? This cannot be undone.")) {
      return;
    }
    try {
      await api.deleteUser(user._id);
      // Go Home and sign out in one update (see Navbar).
      startTransition(() => {
        navigate("/");
        logout();
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page narrow">
      <h1>My Profile</h1>

      <form className="card form" onSubmit={handleSubmit}>
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" value={form.name} onChange={handleChange} required />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="password">New password (leave blank to keep the current one)</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          minLength={8}
        />

        {message && <p className="success" role="status">{message}</p>}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn">
          Save changes
        </button>
      </form>

      <div className="card">
        <h2>Delete account</h2>
        <p>This permanently deletes your account and all of your registrations.</p>
        <button type="button" className="btn btn-danger" onClick={handleDelete}>
          Delete my account
        </button>
      </div>
    </div>
  );
}
