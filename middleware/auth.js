const jwt = require('jsonwebtoken');

async function auth(request) {
  const authHeader = request.headers.get('authorization');

  if (!authHeader) {
    return {
      error: {
        status: 401,
        msg: 'No token, authorization denied'
      }
    };
  }

  try {
    const token = authHeader.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    return {
      user: decoded.user
    };
  } catch (err) {
    return {
      error: {
        status: 401,
        msg: 'Token is not valid'
      }
    };
  }
}

module.exports = auth;
