import React from 'react';
import './Sidebar.css';

const Sidebar = ({ collapsed, onToggle, conversationData, selectedSessionId, onSessionSelect }) => {
  const getSessionName = (session) => {
    if (!session) return 'Chat 1';
    const sessionId = session.original_session_id;
    const parts = sessionId.split('/');
    return `Chat ${parts[parts.length - 1] || '1'}`;
  };

  const getFirstUserMessage = (session) => {
    if (!session) return 'Show me all Java repositories with more than 5 sta...';
    const firstUserMessage = session.turns.find(turn => turn.type === 'user_message');
    if (firstUserMessage) {
      const text = firstUserMessage.user_message.text;
      return text.length > 40 ? text.substring(0, 40) + '...' : text;
    }
    return 'Show me all Java repositories with more than 5 sta...';
  };

  const getSessions = () => {
    if (!conversationData) return [];
    
    if (conversationData.sessions) {
      // Multiple sessions format
      return conversationData.sessions;
    } else if (conversationData.original_session_id) {
      // Single session format
      return [conversationData];
    }
    
    return [];
  };

  const sessions = getSessions();

  const sessionHasSkill = (session, skillName) => {
    if (!session || !Array.isArray(session.turns)) return false;
    return session.turns.some((turn) => {
      if (turn.type === 'skill_triggered' && turn.skill_triggered?.skill_name === skillName) return true;
      if (turn.type === 'skill_executed' && turn.skill_executed?.skill_name === skillName) return true;
      return false;
    });
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <button className="toggle-button" onClick={onToggle}>
          {collapsed ? '→' : '←'}
        </button>
        {!collapsed && <h2>Chat Sessions</h2>}
      </div>
      
      {!collapsed && (
        <div className="sidebar-content">
          {sessions.map((session, index) => {
            const isSelected = session.original_session_id === selectedSessionId;
            return (
              <div 
                key={session.original_session_id} 
                className={`chat-session ${isSelected ? 'selected' : ''}`}
                onClick={() => onSessionSelect(session.original_session_id)}
              >
                <div className="session-block">
                  <div className="session-markers">
                    {sessionHasSkill(session, 'auto_resolve') && (
                      <span className="marker marker-success" title="Auto Resolve" aria-label="Auto Resolve">✓</span>
                    )}
                    {sessionHasSkill(session, 'create_ticket') && (
                      <span className="marker marker-warning" title="Create Ticket" aria-label="Create Ticket">!</span>
                    )}
                  </div>
                  <div className="session-header">
                    <span className="session-icon">D</span>
                    <span className="session-name">{getFirstUserMessage(session)}</span>
                  </div>
                  <div className="session-details">
                    <small>{getSessionName(session)}</small>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Sidebar;
