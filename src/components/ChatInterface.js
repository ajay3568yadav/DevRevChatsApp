import React, { useRef, useEffect, useState } from 'react';
import './ChatInterface.css';
import Message from './Message';
import ToolBlock from './ToolBlock';
import RightPanel from './RightPanel';

const ChatInterface = ({ conversation }) => {
  const messagesEndRef = useRef(null);
  const [selectedToolId, setSelectedToolId] = useState(null);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [selectedSearchResults, setSelectedSearchResults] = useState(null);
  const [selectedToolName, setSelectedToolName] = useState('');

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const handleToolSelect = (searchResults, toolName, toolId) => {
    setSelectedSearchResults(searchResults);
    setSelectedToolName(toolName);
    setSelectedToolId(toolId);
    setRightPanelOpen(true);
  };

  const handleCloseRightPanel = () => {
    setRightPanelOpen(false);
    setSelectedToolId(null);
    setSelectedSearchResults(null);
    setSelectedToolName('');
  };

  // Process all turns to show user messages, AI messages, and tool calls
  const getDisplayItems = () => {
    const items = [];

    conversation.turns.forEach((turn, index) => {
      if (turn.type === 'user_message') {
        items.push({
          id: `user-${index}`,
          type: 'user',
          content: turn.user_message.text,
          timestamp: turn.created_at,
          turn: turn
        });
      } else if (turn.type === 'skill_triggered') {
        items.push({
          id: `tool-triggered-${index}`,
          type: 'tool-triggered',
          toolData: turn.skill_triggered,
          timestamp: turn.created_at,
          turn: turn
        });
      } else if (turn.type === 'skill_executed') {
        items.push({
          id: `tool-executed-${index}`,
          type: 'tool-executed',
          toolData: turn.skill_executed,
          timestamp: turn.created_at,
          turn: turn
        });
      } else if (turn.type === 'ai_message') {
        items.push({
          id: `ai-${index}`,
          type: 'ai',
          content: turn.ai_message.text,
          timestamp: turn.created_at,
          metadata: turn.ai_message.metadata,
          turn: turn
        });
      }
    });

    return items;
  };

  const items = getDisplayItems();

  return (
    <div className={`chat-interface ${rightPanelOpen ? 'right-panel-open' : ''}`}>
      <div className="messages-container">
        {items.map((item) => {
          if (item.type === 'user' || item.type === 'ai') {
            return <Message key={item.id} message={item} />;
          } else if (item.type === 'tool-triggered') {
            return (
              <div key={item.id} className="tool-container">
                <div className="timestamp">{formatTimestamp(item.timestamp)}</div>
                <ToolBlock 
                  toolData={item.toolData} 
                  type="triggered" 
                  isSelected={selectedToolId === item.id}
                  onSelect={(searchResults, toolName) => handleToolSelect(searchResults, toolName, item.id)}
                />
              </div>
            );
          } else if (item.type === 'tool-executed') {
            return (
              <div key={item.id} className="tool-container">
                <div className="timestamp">{formatTimestamp(item.timestamp)}</div>
                <ToolBlock 
                  toolData={item.toolData} 
                  type="executed" 
                  isSelected={selectedToolId === item.id}
                  onSelect={(searchResults, toolName) => handleToolSelect(searchResults, toolName, item.id)}
                />
              </div>
            );
          }
          return null;
        })}
        <div ref={messagesEndRef} />
      </div>
      
      <RightPanel
        isOpen={rightPanelOpen}
        onClose={handleCloseRightPanel}
        searchResults={selectedSearchResults}
        toolName={selectedToolName}
      />
    </div>
  );
};

const formatTimestamp = (timestamp) => {
  try {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    return timestamp;
  }
};

export default ChatInterface;
