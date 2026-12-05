import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState("");

  // Only signed-in users have registrations to show.
  useEffect(() => {
    if (!user) return;
    api
      .listRegistrations()
      .then(setRegistrations)
      .catch((err) => setError(err.message));
  }, [user]);

  return (
    <div className="page">
      <section className="hero">
        <img src="/logo.png" alt="BR Pro logo" className="hero-logo" />
        <h1>BR Pro</h1>
        <p className="tagline">Books &amp; Records Professional</p>
        <p>
          Welcome! BR Pro helps small and medium-sized businesses register,
          keep their business records in one secure place, and stay on top of
          their registration and compliance requirements.
        </p>
        <p>BR Pro is deployed through an automated GitHub-based CI/CD workflow.</p>

        {!user && (
          <div className="button-row center">
            <Link to="/register" className="btn">
              Sign Up
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign In
            </Link>
          </div>
        )}
      </section>

      {user ? (
        <section className="card">
          <h2>Welcome back, {user.name}</h2>
          <h3>Your business registrations</h3>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {registrations.length === 0 && !error ? (
            <p>
              You have no registrations yet.{" "}
              <Link to="/registrations">Add your first one.</Link>
            </p>
          ) : (
            <ul className="simple-list">
              {registrations.map((item) => (
                <li key={item._id}>
                  <strong>{item.businessName}</strong> – {item.businessType},{" "}
                  {item.province}{" "}
                  <span className={`badge badge-${item.status.replace(" ", "-")}`}>
                    {item.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Link to="/registrations" className="btn">
            Manage registrations
          </Link>
        </section>
      ) : (
        <section className="card">
          <h2>Get started</h2>
          <p>
            Sign in to view and manage your business registrations, or create a
            free account to get started.
          </p>
        </section>
      )}
    </div>
  );
}
