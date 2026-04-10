const http = require('http');

// Create a simple HTTP server
const server = http.createServer((req, res) => {
  console.log(`Request received: ${req.method} ${req.url}`);
  res.writeHead(200, {'Content-Type': 'text/plain'});
  res.end('Hello World\n');
});

// Listen on port 9000 on all interfaces
server.listen(9000, '0.0.0.0', () => {
  console.log('Server running at http://localhost:9000/');
});
