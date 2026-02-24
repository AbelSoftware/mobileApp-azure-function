const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const User = require('../../models/User');
//const auth = require('../../middleware/auth');

app.http('getUsers', {
  methods: ['GET'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();
    

    try {
      // 🔐 Auth check
      // const authResult = await auth(request);

      // if (authResult.error) {
      //   return {
      //     status: authResult.error.status,
      //     jsonBody: { msg: authResult.error.msg }
      //   };
      // }

      // const user = authResult.user;

      // 🛑 Role check
      // if (user.role !== 'Admin') {
      //   return {
      //     status: 403,
      //     jsonBody: { status: 403, msg: 'Access denied' }
      //   };
      // }

      // 📦 Fetch users
      const users = await User.find().select('-password -__v');

      return {
        status: 200,
        jsonBody: { status: 200, users }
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
