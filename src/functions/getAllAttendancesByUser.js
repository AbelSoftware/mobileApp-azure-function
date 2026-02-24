const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const auth = require('../../middleware/auth');

app.http('getAllAttendancesByUser', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {

    try {
      await connectDB();

      // 🔐 AUTH
      const authResult = await auth(request);

      if (authResult.error) {
        return {
          status: 401,
          jsonBody: authResult.error
        };
      }

      const userid = authResult.user?.userid;

      if (!userid) {
        return {
          status: 401,
          jsonBody: { msg: "User ID missing in token" }
        };
      }

      const attendances = await Attendance
        .find({ userid })
        .sort({ _id: -1 })
        .limit(30);

      if (!attendances.length) {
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
      context.log("ERROR:", err);
      return {
        status: 500,
        jsonBody: { msg: "Server error", error: err.message }
      };
    }
  }
});
