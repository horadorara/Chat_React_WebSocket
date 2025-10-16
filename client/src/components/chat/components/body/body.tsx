import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./style.module.css";
import EmojiPicker from "./reaction/emojipicker";
import { v4 as uuidv4 } from "uuid";

interface Message {
  text: string;
  name: string;
  id: string;
}

interface BodyProps {
  messages: Message[];
  socket: WebSocket | null;
}

const Body: React.FC<BodyProps> = ({ messages, socket }) => {
  const navigate = useNavigate();
  const [selectedEmojis, setSelectedEmojis] = useState<{ [id: string]: string | null }>({});
  const [emojiPickerVisibility, setEmojiPickerVisibility] = useState<{ [id: string]: boolean }>({});

  const handleLeave = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleEmojiSelect = (emoji: string, messageId: string) => {
    setSelectedEmojis((prev) => ({ ...prev, [messageId]: emoji }));
    setEmojiPickerVisibility((prev) => ({ ...prev, [messageId]: false }));

    const message = {
      type: 'selectedEmoji',
      messageId,
      emoji,
    };

    socket?.send(JSON.stringify(message));
  };

  useEffect(() => {
    // Handle selected emojis received from the server
    const handleSelectedEmoji = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        setSelectedEmojis((prev) => ({ ...prev, [data.messageId]: data.emoji }));
      } catch (error) {
        console.error(`Error parsing selected emoji: ${error}`);
      }
    };

    if (socket) {
      socket.addEventListener('message', handleSelectedEmoji);
    }

    return () => {
      if (socket) {
        socket.removeEventListener('message', handleSelectedEmoji);
      }
    };
  }, [socket]);

  return (
    <>
      <header className={styles.header}>
        <button className={styles.btn} onClick={handleLeave}>
          Покинуть чат
        </button>
      </header>

      <div className={styles.container}>
        {messages.map((element: Message) => (
          <div
            className={styles.chats}
            key={element.id || uuidv4()}
            onMouseEnter={() => setEmojiPickerVisibility((prev) => ({ ...prev, [element.id]: true }))}
            onMouseLeave={() => setEmojiPickerVisibility((prev) => ({ ...prev, [element.id]: false }))}
          >
            {element.name === localStorage.getItem("user") ? (
              <>
                <p className={styles.senderName}>Вы</p>
                <div className={styles.messageSender}>
                  <p>{element.text}</p>
                  {selectedEmojis[element.id] && (
                    <span className={styles.selectedEmoji}>{selectedEmojis[element.id]}</span>
                  )}
                  {emojiPickerVisibility[element.id] && (
                    <EmojiPicker onSelect={(emoji) => handleEmojiSelect(emoji, element.id)} />
                  )}
                </div>
              </>
            ) : (
              <>
                <p>{element.name}</p>
                <div className={styles.messageRecipient}>
                  <p>{element.text}</p>
                  {selectedEmojis[element.id] && (
                    <span className={styles.selectedEmoji}>{selectedEmojis[element.id]}</span>
                  )}
                  {emojiPickerVisibility[element.id] && (
                    <EmojiPicker onSelect={(emoji) => handleEmojiSelect(emoji, element.id)} />
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
};

export default Body;
