import React, { useState, useEffect } from 'react';
import './App.css';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';

function App() {
  const [conversationData, setConversationData] = useState(null);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Load the test.json file by default
  useEffect(() => {
    loadDefaultData();
  }, []);

  const loadDefaultData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/test.json');
      if (response.ok) {
        const data = await response.json();
        setConversationData(data);
        
        // Auto-select first session if multiple sessions exist
        if (data.sessions && data.sessions.length > 0) {
          setSelectedSessionId(data.sessions[0].original_session_id);
        } else if (data.original_session_id) {
          setSelectedSessionId(data.original_session_id);
        }
      } else {
        console.error('Failed to load test.json');
      }
    } catch (error) {
      console.error('Error loading default data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (data) => {
    setConversationData(data);
    
    // Auto-select first session if multiple sessions exist
    if (data.sessions && data.sessions.length > 0) {
      setSelectedSessionId(data.sessions[0].original_session_id);
    } else if (data.original_session_id) {
      setSelectedSessionId(data.original_session_id);
    }
  };

  const handleSessionSelect = (sessionId) => {
    setSelectedSessionId(sessionId);
  };

  // Get the current session to display
  const getCurrentSession = () => {
    if (!conversationData || !selectedSessionId) return null;
    
    if (conversationData.sessions) {
      // Multiple sessions format
      return conversationData.sessions.find(session => session.original_session_id === selectedSessionId);
    } else if (conversationData.original_session_id === selectedSessionId) {
      // Single session format
      return conversationData;
    }
    
    return null;
  };

  const currentSession = getCurrentSession();

  return (
    <div className="App">
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        conversationData={conversationData}
        selectedSessionId={selectedSessionId}
        onSessionSelect={handleSessionSelect}
      />
      
      <main className={`app-main ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {loading ? (
          <div className="loading">Loading conversation...</div>
        ) : currentSession ? (
          <ChatInterface conversation={currentSession} />
        ) : (
          <div className="no-data">
            <p>No conversation data loaded. Please upload a JSON file or ensure test.json is available.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
