import json
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class UserMessage:
    """Represents a user message in the conversation"""
    text: str
    created_at: str
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'UserMessage':
        user_msg = data.get('user_message', {})
        return cls(
            text=user_msg.get('text', ''),
            created_at=data.get('created_at', '')
        )


@dataclass
class AIMessage:
    """Represents an AI-generated message"""
    text: str
    created_at: str
    first_token_timestamp: Optional[str] = None
    thinking_messages: List[Any] = field(default_factory=list)
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'AIMessage':
        ai_msg = data.get('ai_message', {})
        metadata = ai_msg.get('metadata', {})
        return cls(
            text=ai_msg.get('text', ''),
            created_at=data.get('created_at', ''),
            first_token_timestamp=metadata.get('first_token_timestamp'),
            thinking_messages=metadata.get('thinking_messages', [])
        )


@dataclass
class SkillTriggered:
    """Represents when a skill/tool is triggered"""
    skill_name: str
    skill_call_id: str
    args: Dict[str, Any]
    created_at: str
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'SkillTriggered':
        skill_data = data.get('skill_triggered', {})
        return cls(
            skill_name=skill_data.get('skill_name', ''),
            skill_call_id=skill_data.get('skill_call_id', ''),
            args=skill_data.get('args', {}),
            created_at=data.get('created_at', '')
        )


@dataclass
class SearchResult:
    """Represents a single search result"""
    content: str
    id: str
    metadata: Dict[str, Any]
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'SearchResult':
        return cls(
            content=data.get('content', ''),
            id=data.get('id', ''),
            metadata=data.get('metadata', {})
        )


@dataclass
class SkillExecuted:
    """Represents the result of a skill execution"""
    skill_name: str
    skill_call_id: str
    output: Dict[str, Any]
    created_at: str
    search_results: List[SearchResult] = field(default_factory=list)
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'SkillExecuted':
        skill_data = data.get('skill_executed', {})
        output = skill_data.get('output', {})
        
        # Parse search results if they exist
        search_results = []
        if 'search_results' in output:
            search_results = [
                SearchResult.from_dict(result) 
                for result in output['search_results']
            ]
        
        return cls(
            skill_name=skill_data.get('skill_name', ''),
            skill_call_id=skill_data.get('skill_call_id', ''),
            output=output,
            created_at=data.get('created_at', ''),
            search_results=search_results
        )
    
    def has_search_results(self) -> bool:
        """Check if this skill execution has search results"""
        return len(self.search_results) > 0
    
    def is_create_ticket(self) -> bool:
        """Check if this is a create_ticket skill execution"""
        return self.skill_name == 'create_ticket'


@dataclass
class ConversationMetadata:
    """Metadata for the entire conversation"""
    session_id: str
    user_id: str
    agent_id: str
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'ConversationMetadata':
        return cls(
            session_id=data.get('session_id', ''),
            user_id=data.get('user_id', ''),
            agent_id=data.get('agent_id', '')
        )


@dataclass
class ConversationTurn:
    """Represents a single turn in the conversation"""
    type: str
    data: Any  # Will be one of the message/skill classes
    created_at: str
    
    def __post_init__(self):
        """Ensure the data matches the expected type"""
        type_mapping = {
            'user_message': UserMessage,
            'ai_message': AIMessage,
            'skill_triggered': SkillTriggered,
            'skill_executed': SkillExecuted
        }
        
        if self.type in type_mapping and not isinstance(self.data, type_mapping[self.type]):
            raise ValueError(f"Data type mismatch for turn type '{self.type}'")


@dataclass
class ParsedConversation:
    """Complete parsed conversation structure"""
    original_session_id: str
    annotation: str
    turns: List[ConversationTurn]
    metadata: ConversationMetadata
    props: Dict[str, Any] = field(default_factory=dict)
    
    def get_user_messages(self) -> List[UserMessage]:
        """Get all user messages from the conversation"""
        return [turn.data for turn in self.turns if turn.type == 'user_message']
    
    def get_ai_messages(self) -> List[AIMessage]:
        """Get all AI messages from the conversation"""
        return [turn.data for turn in self.turns if turn.type == 'ai_message']
    
    def get_skill_executions(self) -> List[SkillExecuted]:
        """Get all skill execution results"""
        return [turn.data for turn in self.turns if turn.type == 'skill_executed']
    
    def get_conversation_flow(self) -> List[str]:
        """Get the flow of conversation types in order"""
        return [turn.type for turn in self.turns]


@dataclass
class MultipleSessionsData:
    """Represents multiple chat sessions"""
    sessions: List[ParsedConversation]
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'MultipleSessionsData':
        sessions_data = data.get('sessions', [])
        sessions = [ConversationParser.parse_conversation(session) for session in sessions_data]
        return cls(sessions=sessions)
    
    def get_session_by_id(self, session_id: str) -> Optional[ParsedConversation]:
        """Get a specific session by its original_session_id"""
        for session in self.sessions:
            if session.original_session_id == session_id:
                return session
        return None
    
    def get_session_count(self) -> int:
        """Get the total number of sessions"""
        return len(self.sessions)


class ConversationParser:
    """Parser for conversation JSON data"""
    
    @staticmethod
    def parse_turn(turn_data: Dict[str, Any]) -> ConversationTurn:
        """Parse a single turn from the conversation"""
        turn_type = turn_data.get('type')
        created_at = turn_data.get('created_at', '')
        
        if turn_type == 'user_message':
            data = UserMessage.from_dict(turn_data)
        elif turn_type == 'ai_message':
            data = AIMessage.from_dict(turn_data)
        elif turn_type == 'skill_triggered':
            data = SkillTriggered.from_dict(turn_data)
        elif turn_type == 'skill_executed':
            data = SkillExecuted.from_dict(turn_data)
        else:
            raise ValueError(f"Unknown turn type: {turn_type}")
        
        return ConversationTurn(type=turn_type, data=data, created_at=created_at)
    
    @staticmethod
    def parse_conversation(json_data: Dict[str, Any]) -> ParsedConversation:
        """Parse the complete conversation JSON"""
        turns_data = json_data.get('turns', [])
        turns = [ConversationParser.parse_turn(turn) for turn in turns_data]
        
        metadata = ConversationMetadata.from_dict(json_data.get('metadata', {}))
        
        return ParsedConversation(
            original_session_id=json_data.get('original_session_id', ''),
            annotation=json_data.get('annotation', ''),
            turns=turns,
            metadata=metadata,
            props=json_data.get('props', {})
        )
    
    @staticmethod
    def parse_from_file(file_path: str) -> ParsedConversation:
        """Parse conversation from a JSON file"""
        with open(file_path, 'r', encoding='utf-8') as file:
            json_data = json.load(file)
        return ConversationParser.parse_conversation(json_data)
    
    @staticmethod
    def parse_from_string(json_string: str) -> ParsedConversation:
        """Parse conversation from a JSON string"""
        json_data = json.loads(json_string)
        return ConversationParser.parse_conversation(json_data)
    
    @staticmethod
    def parse_multiple_sessions_from_file(file_path: str) -> MultipleSessionsData:
        """Parse multiple sessions from a JSON file"""
        with open(file_path, 'r', encoding='utf-8') as file:
            json_data = json.load(file)
        return MultipleSessionsData.from_dict(json_data)
    
    @staticmethod
    def parse_multiple_sessions_from_string(json_string: str) -> MultipleSessionsData:
        """Parse multiple sessions from a JSON string"""
        json_data = json.loads(json_string)
        return MultipleSessionsData.from_dict(json_data)
    
    @staticmethod
    def auto_parse_from_file(file_path: str):
        """Automatically detect and parse single session or multiple sessions from file"""
        with open(file_path, 'r', encoding='utf-8') as file:
            json_data = json.load(file)
        
        # Check if it's multiple sessions format
        if 'sessions' in json_data:
            return MultipleSessionsData.from_dict(json_data)
        else:
            return ConversationParser.parse_conversation(json_data)
    
    @staticmethod
    def auto_parse_from_string(json_string: str):
        """Automatically detect and parse single session or multiple sessions from string"""
        json_data = json.loads(json_string)
        
        # Check if it's multiple sessions format
        if 'sessions' in json_data:
            return MultipleSessionsData.from_dict(json_data)
        else:
            return ConversationParser.parse_conversation(json_data)


# Example usage and demonstration
def demonstrate_parser():
    """Demonstrate how to use the parser"""
    
    # Example JSON loaded from test.json (file placed next to this script)
    from pathlib import Path

    sample_path = Path(__file__).with_name('test.json')
    try:
        sample_json = sample_path.read_text(encoding='utf-8')
    except FileNotFoundError:
        raise FileNotFoundError(f"Could not find test.json at {sample_path}. Please ensure the file exists next to chat_parser.py")
    
    # Auto-parse to handle both single session and multiple sessions
    parsed_data = ConversationParser.auto_parse_from_string(sample_json)
    
    if isinstance(parsed_data, MultipleSessionsData):
        print(f"Multiple Sessions Format Detected!")
        print(f"Total sessions: {parsed_data.get_session_count()}")
        
        for i, session in enumerate(parsed_data.sessions):
            print(f"\n=== Session {i+1} ===")
            print(f"Session ID: {session.original_session_id}")
            print(f"Number of turns: {len(session.turns)}")
            print(f"Conversation flow: {session.get_conversation_flow()}")
            
            # Access specific message types
            user_messages = session.get_user_messages()
            ai_messages = session.get_ai_messages()
            skill_executions = session.get_skill_executions()
            
            print(f"User messages: {len(user_messages)}")
            print(f"AI messages: {len(ai_messages)}")
            print(f"Skill executions: {len(skill_executions)}")
            
            # Show create_ticket skills if any
            create_ticket_skills = [se for se in skill_executions if se.is_create_ticket()]
            if create_ticket_skills:
                print(f"Create ticket skills: {len(create_ticket_skills)}")
    else:
        # Single session format
        conversation = parsed_data
        print(f"Single Session Format Detected!")
        print(f"Session ID: {conversation.original_session_id}")
        print(f"Number of turns: {len(conversation.turns)}")
        print(f"Conversation flow: {conversation.get_conversation_flow()}")
        
        # Access specific message types
        user_messages = conversation.get_user_messages()
        ai_messages = conversation.get_ai_messages()
        skill_executions = conversation.get_skill_executions()
        
        print(f"User messages: {len(user_messages)}")
        print(f"AI messages: {len(ai_messages)}")
        print(f"Skill executions: {len(skill_executions)}")
        
        # Show create_ticket skills if any
        create_ticket_skills = [se for se in skill_executions if se.is_create_ticket()]
        if create_ticket_skills:
            print(f"Create ticket skills: {len(create_ticket_skills)}")
        
        # Print details of each turn
        for i, turn in enumerate(conversation.turns):
            print(f"\nTurn {i+1}: {turn.type}")
            if turn.type == 'user_message':
                print(f"  Text: {turn.data.text}")
            elif turn.type == 'ai_message':
                print(f"  Text: {turn.data.text[:50]}...")
            elif turn.type == 'skill_triggered':
                print(f"  Skill: {turn.data.skill_name}")
                print(f"  Args: {turn.data.args}")
            elif turn.type == 'skill_executed':
                print(f"  Skill: {turn.data.skill_name}")
                if turn.data.is_create_ticket():
                    print(f"  Type: Create Ticket (no search results)")
                else:
                    print(f"  Results: {len(turn.data.search_results)} search results")


if __name__ == "__main__":
    demonstrate_parser()