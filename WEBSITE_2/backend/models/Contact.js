const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
      index: true
    },
    phone: {
      type: String,
      trim: true,
      default: ""
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: [true, "Associated company is required"],
      index: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Contact", contactSchema);
