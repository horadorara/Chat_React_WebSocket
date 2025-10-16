import React, { useEffect, useState } from "react";
import Body from "./components/body/body";
import MessageBlock from "./components/message-block/message-block";
import styles from './style.module.css';

interface Message {
    text: string;
    name: string;
    id: string;
}

interface ChatPageProps {
    socket: WebSocket | null;
}

const ChatPage: React.FC<ChatPageProps> = ({ socket }) => {
    const [messages, setMessages] = useState<Message[]>([]);

    
    useEffect(() => {
        const handleResponse = (event: MessageEvent) => {
            try {
                const data: Message = JSON.parse(event.data);
                if (data.text.trim() !== "") {
                    setMessages((prevMessages) => [...prevMessages, data]);
                }
            } catch (error) {
                console.error(`Error parsing message: ${error}`);
            }
        };
    
        if (socket) {
            socket.addEventListener('message', handleResponse);
        }
    
        return () => {
            if (socket) {
                socket.removeEventListener('message', handleResponse);
            }
        };
    }, [socket, messages]);

    return (
        <div className={styles.chat}>
            <main className={styles.main}>
                <Body  socket={socket} messages={messages} />
                <MessageBlock socket={socket} />
            </main>
        </div>
    );
};

export default ChatPage;
