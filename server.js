// server.js
const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/connectDB");
const userRoute = require("./routes/userRoutes");
const blogRoute = require("./routes/blogRoutes");

dotenv.config();

const app = express();

// ✅ Connect to MongoDB
connectDB()
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ DB Connection Error:", err.message));

// ✅ Middleware
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

// ✅ CORS setup
const allowedOrigins = [
  "https://blogger-client-zgij.onrender.com", // your frontend on Render
  "http://localhost:5173", // for local testing
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like Postman)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ✅ Routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/blog", blogRoute);

// ✅ Health check route (important for Render)
app.get("/", (req, res) => {
  res.send("Server is running successfully 🚀");
});

// ✅ Start Server
const PORT = process.env.PORT || 7000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
