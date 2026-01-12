const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {  
      type: String,
      required: true,
    },
    userid: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["Employee", "TeamLead", "Manager", "HR", "Admin"],
      required: true,
    },
    respectiveTM: {
      type: String, // userid of the reporting manager
      required: true,
    },
    deviceID: {
      type: String,
      required: false,  // Allow null initially for first login
    },
    profilePhoto: {
      type: String,  // URL or path to profile photo
    },
    jobDescription: {
      type: String,
    },
    employeeID: {
      type: String,
      unique: true,
    },
    jobLocation: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
