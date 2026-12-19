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

connectDB()
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("DB Connection Error:", err.message));

app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());

const allowedOrigins = [
  process.env.CLIENT_ORIGIN,
  "https://blogger-client-mng9.onrender.com",
  "http://localhost:5173",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("/api/v1/user", userRoute);
app.use("/api/v1/blog", blogRoute);

app.get("/", (req, res) => {
  res.send("Server is running successfully");
});

const PORT = process.env.PORT || 7000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
