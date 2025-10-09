const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

const verifyToken = async (req, res, next) => {
  try {
    const bearerToken = req.headers && req.headers.authorization;
    const tokenFromHeader = bearerToken && bearerToken.startsWith("Bearer ") ? bearerToken.split(" ")[1] : null;
    const tokenFromCookie = req.cookies && req.cookies.token;
    const token = tokenFromHeader || tokenFromCookie;

    if (!token) {
      return res.status(401).send({
        message: "Authentication token missing",
        success: false,
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decoded.userId);
    if (!user) {
      return res.status(401).send({
        message: "Unauthorized user",
        success: false,
      });
    }
    req.userId = user._id;
    return next();
  } catch (error) {
    console.log(error);
    return res.status(401).send({
      message: "Invalid or expired token",
      success: false,
    });
  }
};
module.exports = verifyToken;

// Admin guard middleware
module.exports.requireAdmin = async (req, res, next) => {
  try {
    if (!req.userId) {
      return res.status(401).send({ message: "Not authenticated", success: false });
    }
    const user = await userModel.findById(req.userId);
    if (!user || user.role !== "admin") {
      return res.status(403).send({ message: "Admin access required", success: false });
    }
    return next();
  } catch (error) {
    console.log(error);
    return res.status(500).send({ message: "Error checking admin role", success: false });
  }
};
