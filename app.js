
import "dotenv/config";
import express from "express";
import cors from "cors";
import DNS from "dns";
import AdminRoute from "./routes/adminRoute.js";
import { connectDB } from "./config/db.js";
import router from "./routes/index.js";
import { apiResponse } from "./utils/ApiResponse.js";
import cookieParser from "cookie-parser";
import { startOtpCleanupCron } from "./utils/otpCron.js";

DNS.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();

// ================= DATABASE =================
connectDB();

// ================= CORS =================

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://apple-gadgets-ui.vercel.app",
  "https://apple-gadgets-ui-adminpanel.vercel.app",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("BLOCKED CORS ORIGIN:", origin);

    return callback(
      new Error(`CORS blocked for origin: ${origin}`)
    );
  },

  credentials: true,

  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "Accept",
    "X-Requested-With",
  ],

  optionsSuccessStatus: 204,
};

// CORS must be before all routes
app.use(cors(corsOptions));

// Explicit preflight handling
app.options(/.*/, cors(corsOptions));

// ================= BODY PARSER =================

app.use(express.json({ limit: "10mb" }));

app.use(cookieParser());

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ================= ROUTES =================

app.use("/products", router);
app.use("/api/users", router);
app.use("/facebook", router);
app.use("/category", router);
app.use("/api/orders", router);
app.use("/api/dashboard", AdminRoute);
app.use("/api/customers", router);
app.use("/api/landing-pages", router);
app.use("/api/payment/sslcommerz", router);
app.use("/api/cron", router);
app.use("/api/admin-auth", router);

// ================= 404 HANDLER =================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ================= ERROR HANDLER =================

app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err);

  const statusCode = err.statusCode || 500;

  return apiResponse(
    res,
    statusCode,
    err.message || "Internal server error",
    null
  );
});

// ================= OTP CRON =================

if (process.env.ENABLE_OTP_CRON === "true") {
  startOtpCleanupCron();
}

export default app;
