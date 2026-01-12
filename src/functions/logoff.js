const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const auth = require('../../middleware/auth');

app.http('logoff', {
  methods: ['POST'],
  authLevel: 'anonymous',

  handler: async (request, context) => {
    try {
      await connectDB();

      // 🔐 AUTH
      const authResult = await auth(request, context);
      if (authResult.status === 401) return authResult;

      const { userid } = authResult.user;

      // 📦 BODY
      const { lat, long } = await request.json();

      if (!lat || !long) {
        return {
          status: 400,
          jsonBody: { msg: 'Location is required' }
        };
      }

      // 📅 TODAY RANGE
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      let attendance = await Attendance.findOne({
        userid,
        date: { $gte: today, $lt: tomorrow }
      });

      if (!attendance || !attendance.present?.time) {
        return {
          status: 400,
          jsonBody: { msg: 'Not marked present today' }
        };
      }

      // ⏰ LOGOFF
      attendance.logoff = {
        lat,
        long,
        time: new Date()
      };

      await attendance.save();

      return {
        status: 200,
        jsonBody: { msg: 'Logoff marked successfully' }
      };

    } catch (err) {
      context.log(err);
      return {
        status: 500,
        jsonBody: { msg: 'Server error' }
      };
    }
  }
});
