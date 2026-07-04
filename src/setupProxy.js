const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/think',
    createProxyMiddleware({
      target: 'https://api.geminiflash.com',
      changeOrigin: true,
      secure: true,
    })
  );
};
