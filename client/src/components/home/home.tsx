import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './style.module.css';

interface HomeProps {
  socket: WebSocket | null;
}

const Home: React.FC<HomeProps> = ({ socket }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState('');

  useEffect(() => {
    if (socket) {
      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'responseNewUser') {
          console.log(data.users);
        }
      };
    }
  }, [socket]);

  if (!socket) {
    return <div>Loading...</div>;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('user', user);

    navigate('/chat');
    const message = { type: 'newUser', user };
    socket.send(JSON.stringify(message));
  };

  return (
    <form onSubmit={handleSubmit} className={styles.container}>
      <h2>Вход в чат</h2>
      <label htmlFor="user"></label>
      <input type="text" id="user" value={user} onChange={(e) => setUser(e.target.value)} required />
      <button type="submit" className={styles.homeBtn}>
        Войти
      </button>
    </form>
  );
};

export default Home;
