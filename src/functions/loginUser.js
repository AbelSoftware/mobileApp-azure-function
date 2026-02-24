const { app } = require('@azure/functions');
const jwt = require('jsonwebtoken');
const connectDB = require('../../shared/db');
const User = require('../../models/User');

const versionInfo = {
  versionName: process.env.VERSION_NAME,
  versionCode: process.env.VERSION_CODE,
  apkLink: process.env.APK_LINK
};

app.http('loginUser', {
  methods: ['POST'],
  authLevel: 'anonymous',



  handler: async (request, context) => {
    await connectDB();

    try {
      const { userid, password, deviceID } = await request.json();
      let msg;

      context.log({ userid, deviceID });

      // 🔍 Find user
      const user = await User.findOne({ userid });
      if (!user) {
        return {
          status: 400,
          jsonBody: { status: 400, msg: 'Invalid credentials' }
        };
      }

      // 🔐 Password check (same as your Express logic)
      const isMatch = password === user.password;
      if (!isMatch) {
        return {
          status: 400,
          jsonBody: { status: 400, msg: 'Invalid credentials' }
        };
      }

      // 📱 Register device on first login
      if (!user.deviceID) {
        user.deviceID = deviceID;
        msg = 'Login successful, device registered';
        await user.save();
      }

      // 🚫 Device mismatch
      if (user.deviceID !== deviceID) {
        return {
          status: 400,
          jsonBody: { status: 400, msg: 'Device not registered' }
        };
      }

      // 🎟 JWT payload (unchanged)
      const payload = {
        user: {
          id: user.id,
          userName: user.name,
          userid: user.userid,
          role: user.role,
          employeeID: user.employeeID,
          deviceID: user.deviceID
        }
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: '1d'
      });

      return {
        status: 200,
        jsonBody: {
          status: 200,
          msg: msg ? msg : 'Login successful',
          token,
          user: payload.user,
          appInfo: versionInfo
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
