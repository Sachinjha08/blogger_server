const express = require("express");
const {
  registerController,
  loginController,
  getAllUsersController,
  deleteUserController,
  getAllPostsController,
  logoutController,
} = require("../controllers/userControllers");
const verifyToken = require("../middlewares/tokenMiddleware");
const { requireAdmin } = require("../middlewares/tokenMiddleware");
const router = express.Router();

//POST || register
router.post("/register", registerController);
//POST || login
router.post("/login", loginController);
//POST || logout
router.post("/logout", logoutController);
// Admin routes
router.get("/admin/users", verifyToken, requireAdmin, getAllUsersController);
router.delete("/admin/users/:id", verifyToken, requireAdmin, deleteUserController);
router.get("/admin/posts", verifyToken, requireAdmin, getAllPostsController);

module.exports = router;
