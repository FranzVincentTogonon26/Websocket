import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { ENV } from './config/env.js';

const app = express();
const server = http.createServer(app); // Create HTTP server from Express app
const wss = new WebSocketServer({ server }); // Attach WebSocket server to HTTP server

app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev')); // log the request


wss.on('connection', (socket, request) => {
    const ip = request.socket.remoteAddress;

    socket.on('message', (rawData) => {
        const message = rawData.toString();
        console.log(`Received from ${ip}:`, message);

        // Broadcast to all clients
        wss.clients.forEach((client) => {
            if(client.readyState === WebSocket.OPEN) client.send(`Server Broadcast: ${message}`);
        });
    });

    socket.on('error', (error) => {
        console.error(`Error: ${error.message} : ${ip}`);
    });

    socket.on('close', () => {
        console.log('Client disconnected');
    });
});

// Start server
server.listen(ENV.PORT, () => {
    console.log(`Server running on port ${ENV.PORT}`);
});