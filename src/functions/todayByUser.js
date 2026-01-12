const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const auth = require('../../middleware/auth');

app.http('todayByUser', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();

    // 🔐 AUTH
    const authResult = await auth(request, context);
    if (authResult.status === 401) return authResult;

    const { userid } = authResult.user;

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const attendance = await Attendance.findOne({
        userid,
        date: { $gte: today, $lt: tomorrow },
      });

      if (!attendance) {
        return {
          status: 404,
          jsonBody: {
            status: 400,
            msg: "No attendance found for today"
          }
        };
      }

      return {
        status: 200,
        jsonBody: {
          status: 200,
          data: attendance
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
