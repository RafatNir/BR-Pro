const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const registrationRoutes = require("./routes/registrationRoutes");
const userRoutes = require("./routes/userRoutes");

// Fail fast with a clear message instead of a confusing 401 later.
for (const name of ["MONGO_URI", "JWT_SECRET"]) {
    if (!process.env[name]) {
        console.error(`Missing ${name}. Copy .env.example to .env and fill it in.`);
        process.exit(1);
    }
}

connectDB();

const app = express();

// CORS: lets the React app (a different origin) call this API.
// CLIENT_URL can hold one or more comma-separated frontend URLs, e.g.
//   CLIENT_URL=http://localhost:5173,https://br-pro.vercel.app
// If it is not set, any origin is allowed (fine for local development).
const allowedOrigins = process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(",").map((url) => url.trim().replace(/\/$/, ""))
    : true;

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.use("/api/registrations", registrationRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
    res.send("BR Pro API Running");
});

// Unknown route -> JSON 404 (instead of Express's HTML page)
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Last-resort error handler (e.g. malformed JSON body)
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON body" });
    }
    console.error(err);
    res.status(500).json({ message: "Internal Server Error" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
