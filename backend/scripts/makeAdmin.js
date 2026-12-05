// Usage:  npm run make-admin -- someone@example.com
// Promotes an existing user to admin. (Registration can only create normal
// users, so this is how you get your first admin for testing.)
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

(async () => {
    const email = (process.argv[2] || "").trim().toLowerCase();

    if (!email) {
        console.error("Usage: npm run make-admin -- <email>");
        process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOneAndUpdate(
        { email },
        { role: "admin" },
        { new: true }
    );

    console.log(user ? `${user.email} is now an admin.` : `No user with email ${email}.`);
    await mongoose.disconnect();
})().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
