const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const User = require('../../models/User');
const auth = require('../../middleware/auth');

app.http('todayByAll', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();

    //  AUTH
    const authResult = await auth(request, context);
    if (authResult.status === 401) return authResult;

    const { role } = authResult.user;

    //  ADMIN CHECK
    if (role !== 'Admin') {
      return {
        status: 403,
        jsonBody: {
          status: 403,
          msg: 'Access denied'
        }
      };
    }

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const attendances = await Attendance.find({
        date: { $gte: today, $lt: tomorrow },
      });

      const result = await Promise.all(
        attendances.map(async (att) => {
          const user = await User.findOne({ userid: att.userid });

          return {
            userid: att.userid,
            name: user ? user.name : 'Unknown',
            role: user ? user.role : 'Unknown',
            present: att.present,
            logoff: att.logoff,
          };
        })
      );

      return {
        status: 200,
        jsonBody: {
          status: 200,
          result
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
