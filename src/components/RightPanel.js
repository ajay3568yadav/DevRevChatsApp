import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import './RightPanel.css';

const RightPanel = ({ isOpen, onClose, searchResults, toolName }) => {

  const isCreateTicket = toolName === 'create_ticket';
  const isSearchResults = Array.isArray(searchResults);

  const [expandedMap, setExpandedMap] = useState({});

  const toggleExpanded = (idx) => {
    setExpandedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const renderSearchResults = () => {
    if (!isSearchResults || searchResults.length === 0) {
      return (
        <div className="no-results">
          <p>No search results available</p>
        </div>
      );
    }

    return (
      <div className="search-results-list">
        {searchResults.map((result, index) => (
          <div key={index} className="search-result-item">
            <div className="result-header">
              <span className="result-title">
                {result.metadata?.title || `Result ${index + 1}`}
              </span>
              <span className="result-id">{result.id}</span>
            </div>
            
            {result.metadata?.question && (
              <div className="result-question">
                <strong>Question:</strong> {result.metadata.question}
              </div>
            )}
            
            {result.metadata?.answer && (
              <div className="result-answer">
                <strong>Answer:</strong> {result.metadata.answer}
              </div>
            )}

            {result.content && (
              <div className="result-content-collapsible">
                <button
                  className="content-toggle"
                  onClick={() => toggleExpanded(index)}
                  aria-expanded={!!expandedMap[index]}
                >
                  {expandedMap[index] ? 'Hide content' : 'Show content'}
                </button>
                {expandedMap[index] && (
                  <div className="content-body">
                    <div className="content-markdown">
                      <ReactMarkdown>{result.content}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderCreateTicketResults = () => {
    if (!searchResults || typeof searchResults !== 'object') {
      return (
        <div className="no-results">
          <p>No ticket creation data available</p>
        </div>
      );
    }

    return (
      <div className="ticket-creation-details">
        <div className="ticket-section">
          <h4>Ticket Creation Details</h4>
          <div className="ticket-data">
            <pre>{JSON.stringify(searchResults, null, 2)}</pre>
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="right-panel-overlay">
      <div className="right-panel">
        <div className="right-panel-header">
          <h3>
            {isCreateTicket ? 'Ticket Creation Details' : 'Search Results'} - {toolName}
          </h3>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>
        
        <div className="right-panel-content">
          {isCreateTicket ? renderCreateTicketResults() : renderSearchResults()}
        </div>
      </div>
    </div>
  );
};

export default RightPanel;
