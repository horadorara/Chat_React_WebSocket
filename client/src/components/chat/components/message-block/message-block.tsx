import React, { useState } from "react";
import styles from './style.module.css';

interface MessageBlockProps {
    socket: WebSocket | null;
}

const MessageBlock: React.FC<MessageBlockProps> = ({ socket }) => {
    const [message, setMessage] = useState('');

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (socket && message.trim() && localStorage.getItem('user')) {
            const newMessage = {
                text: message,
                name: localStorage.getItem('user'),
                id: `${Math.random()}`,
            };
            socket.send(JSON.stringify(newMessage));
        }
        setMessage('');
    };

    if (!socket) {
        // Обработка случая, когда socket равен null
        return <div>Loading...</div>;
    }

    return (
        <div className={styles.messageBlock}>
            <form className={styles.form} onSubmit={handleSend}>
                <input type="text" className={styles.userMessage} value={message} onChange={(e) => setMessage(e.target.value)} />
                <button className={styles.btn} type="submit">Отправить</button>
            </form>
        </div>
    );
};

export default MessageBlock;
