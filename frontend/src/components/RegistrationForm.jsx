import { useState } from "react";

export const BUSINESS_TYPES = ["Sole Proprietorship", "Partnership", "Corporation"];

export const PROVINCES = [
  "Alberta",
  "British Columbia",
  "Manitoba",
  "New Brunswick",
  "Newfoundland and Labrador",
  "Northwest Territories",
  "Nova Scotia",
  "Nunavut",
  "Ontario",
  "Prince Edward Island",
  "Quebec",
  "Saskatchewan",
  "Yukon",
];

export const STATUSES = ["Pending", "In Progress", "Registered"];

const EMPTY = {
  businessName: "",
  ownerName: "",
  registrationNumber: "",
  businessType: "",
  province: "",
  status: "Pending",
};

// Used for both "create" and "edit": pass `initial` to pre-fill the fields.
export default function RegistrationForm({
  initial,
  submitLabel = "Save",
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <label htmlFor="businessName">Business name</label>
      <input
        id="businessName"
        name="businessName"
        value={form.businessName}
        onChange={handleChange}
        required
      />

      <label htmlFor="ownerName">Owner name</label>
      <input
        id="ownerName"
        name="ownerName"
        value={form.ownerName}
        onChange={handleChange}
        required
      />

      <label htmlFor="registrationNumber">
        Registration / business number (optional)
      </label>
      <input
        id="registrationNumber"
        name="registrationNumber"
        value={form.registrationNumber}
        onChange={handleChange}
        placeholder="e.g. 123456789"
      />

      <label htmlFor="businessType">Business type</label>
      <select
        id="businessType"
        name="businessType"
        value={form.businessType}
        onChange={handleChange}
        required
      >
        <option value="">Select business type</option>
        {BUSINESS_TYPES.map((type) => (
          <option key={type}>{type}</option>
        ))}
      </select>

      <label htmlFor="province">Province</label>
      <select
        id="province"
        name="province"
        value={form.province}
        onChange={handleChange}
        required
      >
        <option value="">Select province</option>
        {PROVINCES.map((province) => (
          <option key={province}>{province}</option>
        ))}
      </select>

      <label htmlFor="status">Status</label>
      <select
        id="status"
        name="status"
        value={form.status}
        onChange={handleChange}
      >
        {STATUSES.map((status) => (
          <option key={status}>{status}</option>
        ))}
      </select>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="button-row">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
