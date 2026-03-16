import React, { useEffect, useState } from 'react';

function App() {

  const [status, setStatus] = useState({
    state: 'connecting',
    message: 'Connecting..'
  });
  const [input, setInput] = useState('');
  const [logs, setLogs] = useState([]);

  const socket = new WebSocket('ws://localhost:8000');

  const appendLog = (label, message) => {
    const entry = `${new Date().toLocaleTimeString()} ${label} ${message} \n`;
    setLogs((prev) => [entry, ...prev]);
  }

  useEffect(() => {
    
    socket.addEventListener('open', () => {
      setStatus({
        state: 'connected',
        message: 'CONNECTED'
      });
      appendLog('[SYSTEM]', 'Tunnel Established..')
    });

    socket.addEventListener('close', () => {
       setStatus({
        state: 'disconnected',
        message: 'DISCONNECTED'
      });
      appendLog('[SYSTEM]', 'Tunnel Collapsed..')
    });

    socket.addEventListener('message', (e) => {
      appendLog('[RECEIVED]', e.data)
    });

  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if(socket.readyState !== WebSocket.OPEN){
      appendLog('[ERROR]', 'No active tunnel found..')
    }

    const message = input.trim();
    socket.send(message);
    appendLog('[SENT]', message );
    setInput('');

  }


  return (
   <div className="flex flex-col justify-center max-w-7xl items-center h-screen text-center text-2xl">
      <h2 className="text-5xl pb-15 font-bold">Websocket Broadcast Console</h2>
      <div className="space-y-6 max-w-2xl w-full px-10">
        <div
          className={`text-xl font-bold ${
            status.state === 'connecting'
              ? 'text-warning'
              : status.state === 'connected'
              ? 'text-success'
              : 'text-error'
          }`}
        >
        {status.message}</div>
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input type="text" className='input w-full' value={input} onChange={(e) => setInput(e.target.value)}/>
          <button className='btn'>Deploy Message</button>
        </form>
        <div className="text-left">Live Stream Logs:</div>
        <div className='h-[600px] border border-	neutral-content rounded-lg p-3 overflow-auto'>
          {
            logs.map((log, index) => (
              <div key={index} className="text-lg text-left text-sm">{log}</div>
            ))
          }
        </div>
      </div>
   </div>
  )
}

export default App
