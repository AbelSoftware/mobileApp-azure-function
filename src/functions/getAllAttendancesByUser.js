const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const auth = require('../../middleware/auth');

app.http('getAllAttendancesByUser', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();

    // 🔐 AUTH
    const authResult = await auth(request, context);
    if (authResult.status === 401) return authResult;

    const { userid } = authResult.user;

    try {
      const attendances = await Attendance
        .find({ userid })
        .sort({ date: -1 });

      if (!attendances || attendances.length === 0) {
        return {
          status: 404,
          jsonBody: {
            status: 404,
            msg: "No attendance records found"
          }
        };
      }

      return {
        status: 200,
        jsonBody: {
          status: 200,
          attendances
        }
      };
    } catch (err) {
      context.log(err.message);
      return {
        status: 500,
        jsonBody: { msg: "Server error" }
      };
    }
  }
});
