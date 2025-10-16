import { useState, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './components/home/home.tsx';
import ChatPage from './components/chat/chat.tsx';

function App() {
  const [socket, setSocket] = useState<WebSocket | null>(null);

  useEffect(() => {
    const newSocket = new WebSocket('ws://localhost:5000');

newSocket.addEventListener('open', () => {
  console.log('WebSocket connection opened');
});

newSocket.addEventListener('message', (event) => {
  console.log('Received message from server:', event.data);
});

newSocket.addEventListener('error', (event) => {
  console.error('WebSocket error:', event);
});

newSocket.addEventListener('close', (event) => {
  console.log('WebSocket connection closed:', event);
});


    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  return (
    <Routes>
      <Route path='/' element={<Home socket={socket} />} />
      <Route path='/chat' element={<ChatPage socket={socket} />} />
    </Routes>
  );
}

export default App;
