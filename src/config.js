const toBool = (value, fallback = false) => {
    if (value === undefined || value === null || value === "") return fallback;
    return String(value).toLowerCase() === "true";
};

const isDev = process.env.NODE_ENV !== "production";

module.exports = {
    mongodb: process.env.MONGODB_URI || "",
    token: process.env.TELEGRAM_BOT_TOKEN || "",
    notifyToken: process.env.TELEGRAM_NOTIFY_TOKEN || "",
    url: process.env.PUBLIC_BASE_URL || "http://127.0.0.1:3001",
    webappUrl: process.env.TELEGRAM_WEBAPP_URL || process.env.PUBLIC_BASE_URL || "",
    secret: process.env.FROST_SHARED_SECRET || "",
    renew: Number(process.env.RENEW_INTERVAL_MS || 20 * 1000),
    dev: toBool(process.env.FROST_DEV, isDev)
};
