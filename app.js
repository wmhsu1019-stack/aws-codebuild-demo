const http = require('http');
const port = process.env.PORT || 8080;

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end('<h1>🎉 恭喜！CodePipeline 全自動部署到 Elastic Beanstalk 成功！</h1>');
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
