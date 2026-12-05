import { useEffect, useState } from "react";
import { api } from "../api/client";
import RegistrationForm from "../components/RegistrationForm";

export default function Registrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false); // "create" form
  const [editing, setEditing] = useState(null); // registration being edited

  // READ: load the list when the page opens.
  useEffect(() => {
    api
      .listRegistrations()
      .then(setRegistrations)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // CREATE
  const handleCreate = async (form) => {
    const created = await api.createRegistration(form);
    setRegistrations([...registrations, created]);
    setShowForm(false);
  };

  // UPDATE
  const handleUpdate = async (form) => {
    const updated = await api.updateRegistration(editing._id, form);
    setRegistrations(
      registrations.map((item) => (item._id === updated._id ? updated : item))
    );
    setEditing(null);
  };

  // DELETE
  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.businessName}"? This cannot be undone.`)) {
      return;
    }
    setError("");
    try {
      await api.deleteRegistration(item._id);
      setRegistrations(registrations.filter((r) => r._id !== item._id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Business Registrations</h1>
        {!showForm && !editing && (
          <button type="button" className="btn" onClick={() => setShowForm(true)}>
            Add registration
          </button>
        )}
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {showForm && (
        <>
          <h2>New registration</h2>
          <RegistrationForm
            submitLabel="Create registration"
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
          />
        </>
      )}

      {editing && (
        <>
          <h2>Edit registration</h2>
          <RegistrationForm
            initial={editing}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        </>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : registrations.length === 0 ? (
        <p>No registrations yet. Click "Add registration" to create one.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Business</th>
                <th>Owner</th>
                <th>Number</th>
                <th>Type</th>
                <th>Province</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((item) => (
                <tr key={item._id}>
                  <td>{item.businessName}</td>
                  <td>{item.ownerName}</td>
                  <td>{item.registrationNumber || "—"}</td>
                  <td>{item.businessType}</td>
                  <td>{item.province}</td>
                  <td>
                    <span className={`badge badge-${item.status.replace(" ", "-")}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="actions">
                    <button
                      type="button"
                      className="btn btn-small"
                      onClick={() => {
                        setShowForm(false);
                        setEditing(item);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-danger"
                      onClick={() => handleDelete(item)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
