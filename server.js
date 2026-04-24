const WebSocket = require('ws');
const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'text/plain'});
  res.end('Gesture Transfer Server Running');
});

const wss = new WebSocket.Server({ server });

let sender = null;
let receiver = null;

wss.on('connection', (ws) => {
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'register') {
        if (data.role === 'sender') {
          sender = ws;
          ws.send(JSON.stringify({type: 'registered', role: 'sender'}));
        } else if (data.role === 'receiver') {
          receiver = ws;
          ws.send(JSON.stringify({type: 'registered', role: 'receiver'}));
        }
      }
      
      if (data.type === 'image' && receiver) {
        receiver.send(JSON.stringify({type: 'image', data: data.data}));
      }
    } catch(e) {}
  });

  ws.on('close', () => {
    if (ws === sender) sender = null;
    if (ws === receiver) receiver = null;
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});
