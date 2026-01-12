const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userid: {
    type: String,
    required: true,
  },
  deviceID: {
    type: String,
    required: false,
  },
  present: {
    lat: Number,
    long: Number,
    time: Date,
  },
  logoff: {
    lat: Number,
    long: Number,
    time: Date,
  },
  status:{
    type: String, 
    enum: ['Present','Present First Half','Present Second Half', 'Absent', 'On Leave'],
    default: 'Absent',
  } ,

  date: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);