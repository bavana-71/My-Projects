# Smart Hall Assistant Chatbot

An advanced AI-powered floating chatbot for the Campus Booking System that helps users find and book halls based on their needs.

## Features

### UI/UX
- **Floating Chat Icon**: Fixed at bottom-right corner with notification badge
- **Expandable Chat Window**: Smooth animations for open/close
- **Chat Interface**: Header, message area, input box with send button
- **Responsive Design**: Works on all screen sizes

### Smart Conversation
- **Natural Language Processing**: Parses user input for event type, capacity, and date
- **Flexible Input**: Accepts messages like "I need a hall for 50 people tomorrow for a seminar"
- **Quick Suggestions**: Clickable chips for common event types (Seminar, Meeting, Workshop)
- **Typing Animation**: "Bot is typing..." indicator

### Intelligent Suggestions
- **Hall Data**: Includes name, capacity, features (AC, Projector, Stage, etc.), availability
- **Smart Filtering**: Based on capacity match, availability, event type relevance
- **Ranking**: Best matches first (closest capacity)
- **Availability Check**: Real-time booking conflict detection

### Integration
- **Booking System**: "Book Now" buttons navigate to halls page with pre-filled booking modal
- **Database Sync**: Real-time availability updates
- **Authentication**: Works with existing user system

## Technical Implementation

### Backend
- **API Endpoint**: `GET /api/chatbot/suggest-halls`
- **Parameters**: message, eventType, capacity, date
- **Response**: Array of suggested halls with details
- **NLP Logic**: Keyword matching for event types, regex for capacity, date parsing

### Frontend
- **Component**: `Chatbot.js` with React hooks
- **Lazy Loading**: Imported with `React.lazy()` for performance
- **State Management**: Local state for messages, typing, notifications
- **Navigation**: Uses `react-router-dom` for booking integration

### Database
- **Enhanced Resource Model**: Added `features` array
- **Sample Data**: 5 halls with various capacities and features

## Usage Examples

1. **Simple Query**: "I need a hall for 50 people"
   - Returns halls with capacity >= 50, sorted by closest match

2. **Detailed Query**: "Seminar hall for 100 seats tomorrow"
   - Filters by event type, capacity, and date availability

3. **Quick Chips**: Click "Seminar" → Input fills with "I need a hall for a seminar"

4. **Booking Flow**: Click "Book Now" → Redirects to halls page with modal open for selected hall

## Files Modified/Created

### Backend
- `models/Resource.js`: Added features field
- `controllers/chatbotController.js`: New suggestion logic
- `routes/chatbot.js`: New API route
- `server.js`: Added chatbot route
- `seed.js`: Updated with features and more halls

### Frontend
- `components/Chatbot.js`: Complete chatbot component
- `App.js`: Added lazy-loaded chatbot
- `pages/Halls.js`: Auto-open booking modal from chatbot

## Performance
- Lazy loading prevents blocking main website load
- Efficient database queries with indexing
- Minimal re-renders with proper state management

## Future Enhancements
- Voice input support
- Dark/light mode toggle
- Estimated pricing display
- Recently booked halls suggestions
- Advanced NLP with machine learning
- Multi-language support

## Testing
- Backend API tested with sample queries
- Frontend builds successfully
- Integration with existing booking system verified

The chatbot provides a modern, intuitive way for users to discover and book halls without manual browsing, significantly improving the user experience of the campus booking system.