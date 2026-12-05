const mongoose = require("mongoose");
const BusinessRegistration = require("../models/BusinessRegistration");

// The only fields a client may set. Anything else in the body is ignored, so
// a client cannot choose `owner` or overwrite timestamps.
const EDITABLE_FIELDS = [
  "businessName",
  "ownerName",
  "registrationNumber",
  "businessType",
  "province",
  "status",
];

const pick = (body, keys) =>
  Object.fromEntries(
    keys.filter((key) => body[key] !== undefined).map((key) => [key, body[key]])
  );

// Maps Mongoose errors to proper HTTP statuses instead of always sending 500.
const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    return res
      .status(400)
      .json({ message: Object.values(error.errors)[0].message });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid value or ID" });
  }
  return res.status(500).json({ message: error.message });
};

// Loads :id and enforces ownership (admins may access any record).
// Sends the error response and returns null if the request should stop.
const loadRegistration = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: "Invalid registration ID" });
    return null;
  }

  const registration = await BusinessRegistration.findById(id);

  if (!registration) {
    res.status(404).json({ message: "Registration not found" });
    return null;
  }

  if (
    req.user.role !== "admin" &&
    String(registration.owner) !== req.user.id
  ) {
    res.status(403).json({ message: "Forbidden" });
    return null;
  }

  return registration;
};

// Create
const createRegistration = async (req, res) => {
  try {
    const registration = await BusinessRegistration.create({
      ...pick(req.body, EDITABLE_FIELDS),
      owner: req.user.id,
    });

    res.status(201).json(registration);
  } catch (error) {
    handleError(res, error);
  }
};

// Read All: your own records (an admin sees everyone's)
const getRegistrations = async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { owner: req.user.id };
    const registrations = await BusinessRegistration.find(filter).sort({
      createdAt: 1,
    });

    res.json(registrations);
  } catch (error) {
    handleError(res, error);
  }
};

// Read One
const getRegistrationById = async (req, res) => {
  try {
    const registration = await loadRegistration(req, res);
    if (registration) res.json(registration);
  } catch (error) {
    handleError(res, error);
  }
};

// Update: only the supplied fields change; save() runs the schema validators.
const updateRegistration = async (req, res) => {
  try {
    const registration = await loadRegistration(req, res);
    if (!registration) return;

    registration.set(pick(req.body, EDITABLE_FIELDS));
    await registration.save();

    res.json(registration);
  } catch (error) {
    handleError(res, error);
  }
};

// Delete
const deleteRegistration = async (req, res) => {
  try {
    const registration = await loadRegistration(req, res);
    if (!registration) return;

    await registration.deleteOne();

    res.json({ message: "Registration deleted" });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  createRegistration,
  getRegistrations,
  getRegistrationById,
  updateRegistration,
  deleteRegistration,
};
