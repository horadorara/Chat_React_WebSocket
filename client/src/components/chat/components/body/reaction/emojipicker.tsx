import React from "react";
import styles from "./style.module.css";

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect }) => {
  const emojis = ["😊", "❤️", "👍", "😄", "😎"];

  return (
    <div className={styles.emojiPicker}>
      {emojis.map((emoji) => (
        <span key={emoji} onClick={() => onSelect(emoji)}>
          {emoji}
        </span>
      ))}
    </div>
  );
};

export default EmojiPicker;
