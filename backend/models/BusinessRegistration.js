const mongoose = require("mongoose");

const businessRegistrationSchema = new mongoose.Schema(
{
    // The user who created this record. Set by the server from the JWT,
    // never from the request body.
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    businessName: {
        type: String,
        required: [true, "businessName is required"],
        trim: true
    },

    ownerName: {
        type: String,
        required: [true, "ownerName is required"],
        trim: true
    },

    // Optional: many owners do not have a CRA business number yet, which is
    // exactly the problem BR Pro is meant to help with.
    registrationNumber: {
        type: String,
        trim: true,
        default: ""
    },

    businessType: {
        type: String,
        required: [true, "businessType is required"],
        trim: true
    },

    province: {
        type: String,
        required: [true, "province is required"],
        trim: true
    },

    status: {
        type: String,
        enum: {
            values: ["Pending", "In Progress", "Registered"],
            message: "status must be Pending, In Progress or Registered"
        },
        default: "Pending"
    }
},
{
    timestamps: true
});

module.exports =
mongoose.model(
    "BusinessRegistration",
    businessRegistrationSchema
);
