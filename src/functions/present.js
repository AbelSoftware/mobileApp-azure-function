const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const auth = require('../../middleware/auth');

app.http('present', {
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();

    try {
      // 🔐 Auth
      const authResult = await auth(request);
      if (authResult.error) {
        return {
          status: authResult.error.status,
          jsonBody: { msg: authResult.error.msg }
        };
      }

      const { userid, deviceID } = authResult.user;

      // 📥 Body
      const { lat, long, status } = await request.json();

      if (!lat || !long) {
        return {
          status: 400,
          jsonBody: { msg: 'Location is required' }
        };
      }

      // 📅 Today range
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // 🔍 Find today’s attendance
      let attendance = await Attendance.findOne({
        userid,
        date: { $gte: today, $lt: tomorrow }
      });

      if (attendance?.present?.time) {
        return {
          status: 400,
          jsonBody: { status: 400, msg: 'Already marked present today' }
        };
      }

      // 🆕 Create if not exists
      if (!attendance) {
        attendance = new Attendance({
          userid,
          status,
          deviceID
        });
      }

      // ✅ Mark present
      attendance.present = {
        lat,
        long,
        time: new Date()
      };

      await attendance.save();

      const attendanceToday = await Attendance.findOne({
        userid,
        date: { $gte: today, $lt: tomorrow }
      });

      return {
        status: 200,
        jsonBody: {
          status: 200,
          data: attendanceToday,
          msg: 'Attendance marked'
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
