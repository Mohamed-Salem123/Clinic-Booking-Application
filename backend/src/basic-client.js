const http = require('http');

// Target server details
const options = {
  hostname: 'localhost',
  port: 9000,
  path: '/',
  method: 'GET'
};

console.log('Attempting to connect to the basic server...');

// Make the HTTP request
const req = http.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  
  res.on('data', (chunk) => {
    console.log(`Response body: ${chunk}`);
  });
});

// Handle errors
req.on('error', (error) => {
  console.error(`Error: ${error.message}`);
});

// End the request
req.end();
