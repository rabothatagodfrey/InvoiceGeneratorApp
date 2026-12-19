// During development, npm start forwards /api requests to the backend, so the
// browser sees one address and the sign-in cookie works without extra setup.
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = (app) => {
  app.use(
    createProxyMiddleware("/api", {
      target: process.env.API_URL || "http://localhost:4000",
    })
  );
};
