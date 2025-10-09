const userModel = require("../models/userModel");
const blogModel = require("../models/blogModel");

// Create Blog Controller
exports.createBlogController = async (req, res) => {
  try {
    const userId = req.userId;
    const { title, img, dsc } = req.body;

    if (!title) {
      return res.status(400).send({
        message: "Title is required",
        success: false,
      });
    }

    const newBlog = new blogModel({
      userId,
      title,
      img,
      dsc,
    });

    await newBlog.save();

    res.status(201).send({
      message: "New blog created",
      success: true,
      newBlog,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      message: "Error while creating blog",
      success: false,
      error,
    });
  }
};

// Update Blog Controller
exports.updateBlogController = async (req, res) => {
  try {
    const userId = req.userId;
    const blogId = req.params.id;
    const { title, img, dsc } = req.body;

    const findBlog = await blogModel.findById({ _id: blogId });

    if (!findBlog) {
      return res.status(404).send({
        message: "Blog not found",
        success: false,
      });
    }

    const updateBlog = await blogModel.findByIdAndUpdate(
      { _id: blogId },
      { userId, title, img, dsc },
      { new: true }
    );

    res.status(200).send({
      message: "Blog updated successfully",
      success: true,
      updateBlog,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      message: "Error while updating blog",
      success: false,
      error,
    });
  }
};

// Delete Blog Controller
exports.deleteBlogController = async (req, res) => {
  try {
    const userId = req.userId;
    const blogId = req.params.id;

    const findBlog = await blogModel.findById(blogId);

    if (!findBlog) {
      return res.status(404).send({
        message: "Blog not found",
        success: false,
      });
    }

    if (userId.toString() !== findBlog.userId.toString()) {
      return res.status(403).send({
        message: "Unauthorized user",
        success: false,
      });
    }

    const deleteBlog = await blogModel.findByIdAndDelete(blogId);

    res.status(200).send({
      message: "Blog deleted successfully",
      success: true,
      deleteBlog,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      message: "Error while deleting blog",
      success: false,
      error,
    });
  }
};

// Get All Blogs Controller
exports.getAllBlogController = async (req, res) => {
  try {
    const blogs = await blogModel.find();

    if (blogs.length === 0) {
      return res.status(404).send({
        message: "No blogs found",
        success: false,
      });
    }

    res.status(200).send({
      message: "Blogs retrieved successfully",
      success: true,
      blogs,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      message: "Error while retrieving blogs",
      success: false,
      error,
    });
  }
};

// Get My Blogs Controller
exports.getMyBlogController = async (req, res) => {
  try {
    const userId = req.userId;
    const blogs = await blogModel.find({ userId });

    if (blogs.length === 0) {
      return res.status(404).send({
        message: "No blogs found for this user",
        success: false,
      });
    }

    res.status(200).send({
      message: "Blogs fetched successfully",
      success: true,
      blogs,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      message: "Error while fetching blogs",
      success: false,
      error,
    });
  }
};

// Toggle Like on a Blog
exports.toggleLikeController = async (req, res) => {
  try {
    const userId = req.userId;
    const blogId = req.params.id;

    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res
        .status(404)
        .send({ message: "Blog not found", success: false });
    }

    const hasLiked = blog.likes.some(
      (id) => id.toString() === userId.toString()
    );
    const hasDisliked =
      blog.dislikes &&
      blog.dislikes.some((id) => id.toString() === userId.toString());
    if (hasDisliked) {
      blog.dislikes = blog.dislikes.filter(
        (id) => id.toString() !== userId.toString()
      );
    }
    if (hasLiked) {
      blog.likes = blog.likes.filter(
        (id) => id.toString() !== userId.toString()
      );
    } else {
      blog.likes.push(userId);
    }
    await blog.save();
    return res.status(200).send({
      message: hasLiked ? "Like removed" : "Blog liked",
      success: true,
      likesCount: blog.likes.length,
      dislikesCount: blog.dislikes ? blog.dislikes.length : 0,
      likes: blog.likes,
      dislikes: blog.dislikes,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      message: "Error toggling like",
      success: false,
      error,
    });
  }
};

// Add Comment to a Blog
exports.addCommentController = async (req, res) => {
  try {
    const userId = req.userId;
    const blogId = req.params.id;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res
        .status(400)
        .send({ message: "Comment text is required", success: false });
    }

    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res
        .status(404)
        .send({ message: "Blog not found", success: false });
    }

    blog.comments.push({ userId, text: text.trim() });
    await blog.save();
    return res.status(201).send({
      message: "Comment added",
      success: true,
      comments: blog.comments,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      message: "Error adding comment",
      success: false,
      error,
    });
  }
};

// Get Comments for a Blog with user details
exports.getCommentsController = async (req, res) => {
  try {
    const blogId = req.params.id;
    const blog = await blogModel
      .findById(blogId)
      .populate("comments.userId", "userName email");
    if (!blog) {
      return res
        .status(404)
        .send({ message: "Blog not found", success: false });
    }
    return res.status(200).send({
      message: "Comments fetched",
      success: true,
      comments: blog.comments,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      message: "Error fetching comments",
      success: false,
      error,
    });
  }
};

// Toggle Dislike on a Blog
exports.toggleDislikeController = async (req, res) => {
  try {
    const userId = req.userId;
    const blogId = req.params.id;

    const blog = await blogModel.findById(blogId);
    if (!blog) {
      return res
        .status(404)
        .send({ message: "Blog not found", success: false });
    }

    const hasDisliked = blog.dislikes.some(
      (id) => id.toString() === userId.toString()
    );
    const hasLiked =
      blog.likes &&
      blog.likes.some((id) => id.toString() === userId.toString());
    if (hasLiked) {
      blog.likes = blog.likes.filter(
        (id) => id.toString() !== userId.toString()
      );
    }
    if (hasDisliked) {
      blog.dislikes = blog.dislikes.filter(
        (id) => id.toString() !== userId.toString()
      );
    } else {
      blog.dislikes.push(userId);
    }
    await blog.save();
    return res.status(200).send({
      message: hasDisliked ? "Dislike removed" : "Blog disliked",
      success: true,
      likesCount: blog.likes.length,
      dislikesCount: blog.dislikes.length,
      likes: blog.likes,
      dislikes: blog.dislikes,
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .send({ message: "Error toggling dislike", success: false, error });
  }
};

// Delete own comment
exports.deleteCommentController = async (req, res) => {
  try {
    const userId = req.userId;
    const blogId = req.params.id;
    const commentId = req.params.commentId;

    // Ensure the comment exists and belongs to the user
    const blog = await blogModel.findOne({
      _id: blogId,
      "comments._id": commentId,
    });
    if (!blog) {
      return res
        .status(404)
        .send({ message: "Comment or blog not found", success: false });
    }
    const target = blog.comments.id(commentId);
    if (!target) {
      return res
        .status(404)
        .send({ message: "Comment not found", success: false });
    }
    if (target.userId.toString() !== userId.toString()) {
      return res
        .status(403)
        .send({
          message: "Not allowed to delete this comment",
          success: false,
        });
    }

    const updateResult = await blogModel.updateOne(
      { _id: blogId },
      { $pull: { comments: { _id: commentId, userId } } }
    );

    if (updateResult.modifiedCount === 0) {
      return res
        .status(400)
        .send({ message: "Comment not deleted", success: false });
    }

    return res.status(200).send({ message: "Comment deleted", success: true });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .send({ message: "Error deleting comment", success: false, error });
  }
};
