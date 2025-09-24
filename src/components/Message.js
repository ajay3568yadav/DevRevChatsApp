import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import './Message.css';

const Message = ({ message }) => {
  const [showMetadata, setShowMetadata] = useState(false);

  const formatTimestamp = (timestamp) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return timestamp;
    }
  };

  return (
    <div className={`message ${message.type}`}>
      <div className="message-timestamp">{formatTimestamp(message.timestamp)}</div>
      
      <div className="message-content">
        {message.type === 'user' ? (
          <div className="user-message">
            {message.content}
          </div>
        ) : (
          <div className="ai-message">
            <div className="ai-content">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
            {message.metadata && (
              <button
                className="metadata-toggle"
                onClick={() => setShowMetadata(!showMetadata)}
                title="Toggle metadata"
              >
                {showMetadata ? '▼' : '▶'} Metadata
              </button>
            )}
            {showMetadata && message.metadata && (
              <div className="message-metadata">
                <h4>Metadata:</h4>
                <pre>{JSON.stringify(message.metadata, null, 2)}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Message;
