import React, { useState } from 'react';
import './ToolBlock.css';

const ToolBlock = ({ toolData, type, isSelected, onSelect }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getToolName = () => {
    if (type === 'triggered') {
      return toolData.skill_name || 'Unknown Tool';
    }
    return toolData.skill_name || 'Unknown Tool';
  };

  const getStatus = () => {
    if (type === 'triggered') {
      return 'Triggered';
    }
    return 'Executed';
  };

  const getArrowSymbol = () => {
    return isExpanded ? '▼' : '▶';
  };

  const handleHeaderClick = () => {
    const searchResults = toolData.output?.search_results;
    const isCreateTicket = getToolName() === 'create_ticket';
    
    if (type === 'executed' && (searchResults || isCreateTicket)) {
      // For create_ticket, pass the output data instead of search_results
      const dataToShow = isCreateTicket ? toolData.output : searchResults;
      onSelect(dataToShow, getToolName());
    } else {
      setIsExpanded(!isExpanded);
    }
  };

  const renderTriggeredContent = () => {
    if (!isExpanded) return null;
    
    return (
      <div className="tool-details">
        <div className="tool-section">
          <h4>Arguments:</h4>
          <pre>{JSON.stringify(toolData.args, null, 2)}</pre>
        </div>
        {toolData.args?.query && (
          <div className="tool-section">
            <h4>Query:</h4>
            <p>{toolData.args.query}</p>
          </div>
        )}
      </div>
    );
  };

  const renderExecutedContent = () => {
    if (!isExpanded) return null;
    
    const searchResults = toolData.output?.search_results;
    const isCreateTicket = getToolName() === 'create_ticket';
    
    return (
      <div className="tool-details">
        <div className="tool-section">
          <h4>Output Summary:</h4>
          {isCreateTicket ? (
            <p>Click on this block to view ticket creation details in the right panel.</p>
          ) : (
            <p>Click on this block to view detailed search results in the right panel.</p>
          )}
          {searchResults && (
            <p><strong>Results found:</strong> {searchResults.length}</p>
          )}
          {isCreateTicket && (
            <p><strong>Ticket created successfully</strong></p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`tool-block ${isSelected ? 'selected' : ''}`}>
      <div className="tool-header" onClick={handleHeaderClick}>
        <div className="tool-icon">
          <span className="tool-arrow">{getArrowSymbol()}</span>
          <span className="tool-wrench">&</span>
        </div>
        <span className="tool-name">{getToolName()}</span>
        <span className="tool-status">{getStatus()}</span>
      </div>
      
      {isExpanded && (
        <>
          {type === 'triggered' && renderTriggeredContent()}
          {type === 'executed' && renderExecutedContent()}
        </>
      )}
    </div>
  );
};

export default ToolBlock;
