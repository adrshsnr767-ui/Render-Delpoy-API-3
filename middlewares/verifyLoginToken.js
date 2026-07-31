const jwt = require("jsonwebtoken");

const verifyLoginToken = (req, res, next) => {
  // pull token forom cookie
  const LoginToken = req.cookies.loginToken;
  console.log(LoginToken);
  // validate token
  if (!LoginToken) {
    return res.status(404).json({
      message: "please login to add products",
    });
  }
  // validate using secrete key
  try {
    const validate = jwt.verify(LoginToken, process.env.JWT_SECRETE_KEY);
    req.user = validate;
    next();
  } catch (error) {
    res.status(500).json({
      message: "token invalid or expired",
    });
  }
};

module.exports = verifyLoginToken;
