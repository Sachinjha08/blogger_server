const express = require("express");
const verifyToken = require("../middlewares/tokenMiddleware");
const {
  createBlogController,
  updateBlogController,
  deleteBlogController,
  getAllBlogController,
  getMyBlogController,
} = require("../controllers/blogControllers");

const router = express.Router();

// POST || Create a new blog
router.post("/create-blogs", verifyToken, createBlogController);

// PUT || Update an existing blog by ID
router.put("/update-blogs/:id", verifyToken, updateBlogController);

// DELETE || Delete a blog by ID
router.delete("/delete-blogs/:id", verifyToken, deleteBlogController);

// GET || Retrieve all blogs (public)
router.get("/get-all-blogs", getAllBlogController);

// GET || Retrieve all blogs for a specific user (logged-in user)
router.get("/get-user-blogs", verifyToken, getMyBlogController);

// POST || Toggle like on a blog
router.post("/:id/like", verifyToken, require("../controllers/blogControllers").toggleLikeController);

// POST || Toggle dislike on a blog
router.post("/:id/dislike", verifyToken, require("../controllers/blogControllers").toggleDislikeController);

// POST || Add comment on a blog
router.post("/:id/comments", verifyToken, require("../controllers/blogControllers").addCommentController);

// GET || Get comments with user details
router.get("/:id/comments", require("../controllers/blogControllers").getCommentsController);

// DELETE || Delete own comment
router.delete(
  "/:id/comments/:commentId",
  verifyToken,
  require("../controllers/blogControllers").deleteCommentController
);

module.exports = router;
