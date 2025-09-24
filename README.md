# DevRev Chat Viewer

A React-based web application for viewing AI conversation data in a ChatGPT-like interface.

## Features

- **ChatGPT-like Interface**: Clean, modern UI similar to ChatGPT
- **Message Display**: Shows user and AI messages with proper formatting
- **File Upload**: Upload custom JSON conversation files
- **Metadata Toggle**: View AI message metadata when available
- **Responsive Design**: Works on desktop and mobile devices
- **Auto-scroll**: Automatically scrolls to the latest message

## JSON Structure

The application expects JSON files with the following structure:

```json
{
  "original_session_id": "session_id",
  "annotation": "annotation",
  "turns": [
    {
      "type": "user_message",
      "user_message": {
        "text": "User message content"
      },
      "created_at": "timestamp"
    },
    {
      "type": "ai_message", 
      "ai_message": {
        "text": "AI response content",
        "metadata": {
          "first_token_timestamp": "timestamp",
          "thinking_messages": []
        }
      },
      "created_at": "timestamp"
    }
  ],
  "metadata": {
    "session_id": "session_id",
    "user_id": "user_id", 
    "agent_id": "agent_id"
  }
}
```

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm start
   ```

3. **Open Browser**:
   Navigate to `http://localhost:3000`

## Usage

1. **Default Data**: The app automatically loads `test.json` from the public directory
2. **Upload Custom File**: Click "Upload JSON" to load your own conversation data
3. **View Messages**: Scroll through the conversation between user and AI
4. **Toggle Metadata**: Click the arrow button next to AI messages to view metadata

## Project Structure

```
src/
├── components/
│   ├── ChatInterface.js    # Main chat display component
│   ├── Message.js          # Individual message component
│   ├── FileUpload.js       # File upload component
│   └── *.css              # Component styles
├── App.js                  # Main application component
├── App.css                 # Main application styles
├── index.js               # Application entry point
└── index.css              # Global styles
```

## Supported Message Types

- **user_message**: User input messages
- **ai_message**: AI response messages (with optional metadata)
- **skill_triggered**: Tool/skill calls (currently filtered out from display)
- **skill_executed**: Tool execution results (currently filtered out from display)

## Styling

The application uses a dark theme similar to ChatGPT with:
- Dark background (#343541)
- Message bubbles with different colors for user/AI
- Smooth scrolling and hover effects
- Responsive design for mobile devices

## Future Enhancements

The current version focuses on displaying user and AI messages. Future versions can include:
- Tool call visualization
- Search functionality
- Message filtering
- Export capabilities
- Advanced metadata display
