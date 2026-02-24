const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const Attendance = require('../../models/Attendance');
const User = require('../../models/User'); // needed if userid is not ObjectId ref
//const auth = require('../../middleware/auth');

// @route   GET /api/attendance/all-records
// @desc    Get all attendance records sorted by date (Admin only)
// @access  Private (Admin)

app.http('getAllAttendances', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();

    // 🔐 AUTH
    // const authResult = await auth(request, context);
    // if (authResult.status === 401) return authResult;

    // const { role } = authResult.user;

    // 🛑 ADMIN CHECK
    // if (role !== 'Admin') {
    //   return {
    //     status: 403,
    //     jsonBody: {
    //       status: 403,
    //       msg: 'Access denied'
    //     }
    //   };
    // }

    try {
      /**
       * NOTE:
       * populate('userid') works ONLY if userid is ObjectId ref.
       * If userid is a string (EMP001), use manual lookup instead.
       */

      const attendances = await Attendance
        .find({})
        .sort({ _id: -1 })
        .limit(30);

      // Manual user mapping (safe for string userid)
      const result = await Promise.all(
        attendances.map(async (att) => {
          const user = await User.findOne({ userid: att.userid });

          return {
            ...att.toObject(),
            user: user
              ? { name: user.name, role: user.role }
              : { name: 'Unknown', role: 'Unknown' }
          };
        })
      );

      return {
        status: 200,
        jsonBody: {
          status: 200,
          attendances: result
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
