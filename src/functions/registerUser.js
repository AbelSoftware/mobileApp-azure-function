const { app } = require('@azure/functions');
const connectDB = require('../../shared/db');
const User = require('../../models/User');

app.http('registerUser', {
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    await connectDB();

    try {
      // ✅ Read request body correctly
      const {
        name,
        userid,
        password,
        role,
        respectiveTM,
        profilePhoto,
        jobDescription,
        employeeID,
        jobLocation
      } = await request.json();

      // 🔍 Check if user already exists
      let user = await User.findOne({ userid });
      if (user) {
        return {
          status: 400,
          jsonBody: { status: 400, msg: 'User already exists' }
        };
      }

      // 🔍 Check unique employeeID
      if (employeeID) {
        const existingEmp = await User.findOne({ employeeID });
        if (existingEmp) {
          return {
            status: 400,
            jsonBody: { status: 400, msg: 'EmployeeID already in use' }
          };
        }
      }

      // 🆕 Create user (plain password as per your logic)
      user = new User({
        name,
        userid,
        password,
        role,
        respectiveTM,
        profilePhoto,
        jobDescription,
        employeeID,
        jobLocation
      });

      await user.save();

      return {
        status: 201,
        jsonBody: { status: 200, msg: 'User created successfully' }
      };
    } catch (err) {
      context.log(err.message);

      // 🧯 Handle Mongo duplicate key error
      if (err.code === 11000) {
        const dupField = err.keyValue
          ? Object.keys(err.keyValue)[0]
          : 'field';

        return {
          status: 400,
          jsonBody: { status: 400, msg: `${dupField} already exists` }
        };
      }

      return {
        status: 500,
        jsonBody: { msg: 'Server error' }
      };
    }
  }
});
