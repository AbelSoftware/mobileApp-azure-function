const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const auth = require('../../middleware/auth');

app.http('countAttendanceByUser', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();

    // 🔐 AUTH
    const authResult = await auth(request, context);
    if (authResult.status === 401) return authResult;

    const { userid } = authResult.user;

    try {
      const now = new Date();

      const startOfMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      );

      const endOfMonth = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        1
      );

      const presentStatuses = [
        'Present',
        'Present First Half',
        'Present Second Half'
      ];

      const presentCount = await Attendance.countDocuments({
        userid,
        date: { $gte: startOfMonth, $lt: endOfMonth },
        status: { $in: presentStatuses },
      });

      const absentCount = await Attendance.countDocuments({
        userid,
        date: { $gte: startOfMonth, $lt: endOfMonth },
        status: 'Absent',
      });

      return {
        status: 200,
        jsonBody: {
          status: 200,
          present: presentCount,
          absent: absentCount,
          month: now.toLocaleString('default', {
            month: 'long',
            year: 'numeric'
          })
        }
      };
    } catch (err) {
      context.log(err.message);
      return {
        status: 500,
        jsonBody: { msg: 'Server error' }
      };
    }
  }
});
