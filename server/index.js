const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ noServer: true });

const PORT = 5000;

app.use(cors({ origin: 'http://localhost:5173' }));

const users = [];
const selectedEmojis = {}; 

server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

wss.on('connection', (ws, req) => {
  const remoteAddress = req.connection.remoteAddress;
  console.log(`${remoteAddress} user connected`);

  ws.on('message', (message) => {
    try {
      const parsedMessage = JSON.parse(message);
      console.log(`Received message from ${remoteAddress}:`, parsedMessage);

      if (parsedMessage.type === 'selectedEmoji' && parsedMessage.emoji) {
        selectedEmojis[parsedMessage.messageId] = parsedMessage.emoji;
      
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            try {
              client.send(JSON.stringify({
                type: 'updateSelectedEmoji',
                messageId: parsedMessage.messageId,
                emoji: parsedMessage.emoji,
              }));
            } catch (sendError) {
              console.error(`Error sending message to ${client._socket.remoteAddress}: ${sendError}`);
            }
          }
        });
      } else if (parsedMessage.text.trim() !== '') {
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            try {
              client.send(JSON.stringify(parsedMessage));
              console.log(`Sent message to ${client._socket.remoteAddress}:`, parsedMessage);
            } catch (sendError) {
              console.error(`Error sending message to ${client._socket.remoteAddress}: ${sendError}`);
            }
          }
        });
      }
      
    } catch (error) {
      console.error(`Error processing message from ${remoteAddress}: ${error}`);
    }
  });

  ws.on('close', () => {
    console.log(`${remoteAddress} disconnected`);
  });

  ws.on('error', (err) => {
    console.error(`WebSocket error: ${err}`);
  });

  ws.on('newUser', (data) => {
    users.push(data);
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ type: 'responseNewUser', users }));
      }
    });
  });
});

server.listen(PORT, () => {
  console.log('Server working');
});