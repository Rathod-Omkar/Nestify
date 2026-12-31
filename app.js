require("dotenv").config();

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const session = require("express-session");
const passport = require("passport");
const ejsMate = require("ejs-mate");
const flash = require("connect-flash");

const Admin = require("./models/admin.js");
const User = require("./models/user.js");
const adminRoutes = require("./routes/admin.js");
const bookingRoutes = require("./routes/bookings.js");
const listingRoutes = require("./routes/listings.js");
const userRoutes = require("./routes/users.js");
const serviceRoutes = require("./routes/services.js");

const sessionOptions = {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    },
};

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

const Mongo_URL = process.env.MONGO_URL;
const PORT = process.env.PORT || 3000;

let dbConnectPromise = null;

async function connectWithRetry(attempt = 1) {
    if (mongoose.connection.readyState === 1) return;
    if (dbConnectPromise) return dbConnectPromise;

    dbConnectPromise = mongoose
        .connect(Mongo_URL, {
            serverSelectionTimeoutMS: 8000,
            connectTimeoutMS: 8000,
        })
        .then(() => {
            console.log("Database Connected!");
        })
        .catch((err) => {
            console.error(`Database Error (attempt ${attempt}):`, err.message);
            const delayMs = Math.min(2000 * attempt, 10000);
            setTimeout(() => connectWithRetry(attempt + 1), delayMs);
        })
        .finally(() => {
            dbConnectPromise = null;
        });

    return dbConnectPromise;
}

mongoose.connection.on("disconnected", () => {
    console.warn("Database disconnected. Attempting reconnect...");
    connectWithRetry();
});

connectWithRetry();

// Health check endpoint for Render / uptime monitors (does not block on DB)
app.get("/healthz", (req, res) => {
    res.status(200).json({
        status: "ok",
        dbReady: mongoose.connection.readyState === 1,
    });
});

// Graceful cold-start guard: wait briefly for DB, or show auto-refreshing wakeup page
app.use(async (req, res, next) => {
    if (mongoose.connection.readyState === 1) return next();

    try {
        await Promise.race([
            connectWithRetry(),
            new Promise((resolve) => setTimeout(resolve, 4000)),
        ]);
    } catch (err) {
        // Handled below if still not connected
    }

    if (mongoose.connection.readyState === 1) return next();

    res.set("Retry-After", "3");
    return res.status(503).send(`<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="refresh" content="3">
    <title>Waking up Nestify...</title>
    <style>
        body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #F8FAFC;
            color: #1E293B;
            font-family: system-ui, -apple-system, sans-serif;
            text-align: center;
            padding: 1.5rem;
        }
        .card {
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            border-radius: 12px;
            padding: 2rem 2.5rem;
            max-width: 420px;
            box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
        }
        .spinner {
            width: 36px;
            height: 36px;
            margin: 0 auto 1rem;
            border: 3px solid #E8F0F7;
            border-top-color: #1F4E79;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        h1 { font-size: 1.25rem; margin: 0 0 0.5rem; color: #1F4E79; }
        p { font-size: 0.95rem; color: #64748B; margin: 0; }
    </style>
</head>
<body>
    <div class="card">
        <div class="spinner"></div>
        <h1>Waking up Nestify…</h1>
        <p>The server is starting up. This page will automatically refresh in a few seconds.</p>
    </div>
</body>
</html>`);
});

// Make flash messages and current user available in every view
app.use(async (req, res, next) => {
    res.locals.currUser = req.user;
    res.locals.currAdmin = null;
    res.locals.flashSuccess = req.flash("success");
    res.locals.flashError = req.flash("error");

    if (req.session.adminId && mongoose.connection.readyState === 1) {
        try {
            res.locals.currAdmin = await Admin.findById(req.session.adminId);
        } catch (err) {
            console.error("Failed to load current admin:", err.message);
        }
    }

    next();
});

app.get("/", (req, res) => {
    if (res.locals.currAdmin) {
        return res.redirect("/admin");
    }

    if (req.isAuthenticated()) {
        return res.redirect("/listings");
    }

    res.redirect("/signup");
});

app.get("/dashboard", (req, res) => {
    res.redirect("/listings");
});

app.get("/my-listings", (req, res) => {
    res.redirect("/listings/my-listings");
});

app.get("/about", (req, res) => {
    res.render("about.ejs");
});

app.get("/contact", (req, res) => {
    res.render("contact.ejs");
});

app.use("/admin", adminRoutes);
app.use("/", userRoutes);
app.use("/", bookingRoutes);
app.use("/listings", listingRoutes);
app.use("/services", serviceRoutes);

// Global error handler — catches any error passed via next(err)
app.use((err, req, res, next) => {
    console.error(err);
    const message = err.message || "An unexpected error occurred.";
    res.status(err.status || 500).render("error.ejs", { message });
});

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`server is listening on port ${PORT}`);
});

function gracefulShutdown(signal) {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
        try {
            await mongoose.connection.close();
        } catch (err) {
            console.error("Error closing database connection:", err.message);
        }
        process.exit(0);
    });
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
