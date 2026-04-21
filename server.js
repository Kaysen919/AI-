module.exports = function(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.statusCode = 200;
  res.end('<html><body><h1>✅ Vercel 连接成功</h1><p>Path: ' + (req.url || '/') + '</p></body></html>');
};