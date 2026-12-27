import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Chatbot = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const [messages, setMessages] = useState([
    { text: 'Hi! I\'m your Smart Hall Assistant. How can I help you find a hall today?', sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [conversationMemory, setConversationMemory] = useState({});
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  // Initialize speech recognition and synthesis
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript);
      };
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        addMessage('Sorry, I couldn\'t hear you. Please try again or type your message.', 'bot');
      };
    }

    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const speak = (text) => {
    if (voiceEnabled && synthRef.current) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      synthRef.current.speak(utterance);
    }
  };

  const addMessage = (text, sender) => {
    setMessages(prev => [...prev, { text, sender }]);
    if (!isOpen && sender === 'bot') {
      setHasNewMessages(true);
    }
    if (sender === 'bot' && voiceEnabled) {
      speak(text);
    }
  };

  const simulateTyping = async (callback) => {
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
    setIsTyping(false);
    callback();
  };

  const parseUserInput = (message) => {
    const lower = message.toLowerCase();
    const parsed = { ...conversationMemory };

    // Event types
    if (lower.includes('seminar') || lower.includes('lecture') || lower.includes('presentation')) {
      parsed.eventType = 'seminar';
    } else if (lower.includes('meeting') || lower.includes('conference') || lower.includes('discussion')) {
      parsed.eventType = 'meeting';
    } else if (lower.includes('workshop') || lower.includes('training') || lower.includes('class')) {
      parsed.eventType = 'workshop';
    } else if (lower.includes('party') || lower.includes('celebration') || lower.includes('event')) {
      parsed.eventType = 'party';
    }

    // Capacity
    const capMatch = lower.match(/(\d+)\s*(people|seats|attendees|guests)/);
    if (capMatch) parsed.capacity = parseInt(capMatch[1]);

    // Date
    if (lower.includes('tomorrow')) {
      const date = new Date();
      date.setDate(date.getDate() + 1);
      parsed.date = date.toISOString().split('T')[0];
    } else if (lower.includes('today')) {
      const date = new Date();
      parsed.date = date.toISOString().split('T')[0];
    } else if (lower.includes('next week')) {
      const date = new Date();
      date.setDate(date.getDate() + 7);
      parsed.date = date.toISOString().split('T')[0];
    }

    // Time
    const timeMatch = lower.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);
    if (timeMatch) {
      let hour = parseInt(timeMatch[1]);
      const minute = timeMatch[2] ? parseInt(timeMatch[2]) : 0;
      const ampm = timeMatch[3]?.toLowerCase();
      if (ampm === 'pm' && hour !== 12) hour += 12;
      if (ampm === 'am' && hour === 12) hour = 0;
      parsed.time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    }

    // Facilities
    const facilities = [];
    if (lower.includes('projector') || lower.includes('screen')) facilities.push('Projector');
    if (lower.includes('ac') || lower.includes('air conditioning')) facilities.push('AC');
    if (lower.includes('stage')) facilities.push('Stage');
    if (lower.includes('sound') || lower.includes('audio')) facilities.push('Sound System');
    if (lower.includes('lighting')) facilities.push('Lighting');
    if (lower.includes('wifi') || lower.includes('internet')) facilities.push('WiFi');
    if (lower.includes('whiteboard')) facilities.push('Whiteboard');
    if (facilities.length > 0) parsed.facilities = facilities;

    // Corrections
    if (lower.includes('change capacity') || lower.includes('change to')) {
      const newCap = lower.match(/change.*to\s*(\d+)/);
      if (newCap) parsed.capacity = parseInt(newCap[1]);
    }

    return parsed;
  };

  const getHalls = async (params) => {
    try {
      const queryParams = { ...params };
      if (params.facilities) {
        queryParams.facilities = JSON.stringify(params.facilities);
      }
      const response = await axios.get('/api/chatbot/suggest-halls', { params: queryParams });
      return response.data.suggestions || [];
    } catch (error) {
      console.error('Error fetching halls:', error);
      return [];
    }
  };

  const handleGeneralQuery = async (message) => {
    const lower = message.toLowerCase();

    if (lower.includes('largest') || lower.includes('biggest')) {
      const halls = await getHalls({});
      const largest = halls.reduce((max, hall) => hall.capacity > max.capacity ? hall : max, halls[0]);
      return `The largest hall is ${largest.name} with capacity for ${largest.capacity} people.`;
    }

    if (lower.includes('available') && lower.includes('now')) {
      const now = new Date();
      const halls = await getHalls({ date: now.toISOString().split('T')[0], time: now.toTimeString().slice(0,5) });
      if (halls.length > 0) {
        return `Currently available halls: ${halls.map(h => h.name).join(', ')}`;
      } else {
        return 'No halls are available right now. Please check for other times.';
      }
    }

    if (lower.includes('projector') || lower.includes('facilities')) {
      const halls = await getHalls({ facilities: ['Projector'] });
      return `Halls with projectors: ${halls.map(h => h.name).join(', ')}`;
    }

    return null;
  };

  const handleSend = async (message = input) => {
    if (!message.trim()) return;

    addMessage(message, 'user');
    const userMessage = message;
    setInput('');

    const parsed = parseUserInput(userMessage);
    setConversationMemory(parsed);

    // Check for general queries first
    const generalResponse = await handleGeneralQuery(userMessage);
    if (generalResponse) {
      simulateTyping(() => addMessage(generalResponse, 'bot'));
      return;
    }

    // Check if we have enough info for suggestions
    if (parsed.capacity || parsed.eventType || parsed.date) {
      const halls = await getHalls(parsed);

      simulateTyping(() => {
        if (halls.length > 0) {
          addMessage(`I found ${halls.length} hall(s) that match your requirements:`, 'bot');
          halls.slice(0, 3).forEach(hall => {
            addMessage(
              <div key={hall.id} className="bg-gray-100 p-3 rounded mb-2">
                <h4 className="font-bold">{hall.name}</h4>
                <p>Capacity: {hall.capacity}</p>
                <p>Features: {hall.features.join(', ')}</p>
                <div className="flex gap-2 mt-2">
                  <button
                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                    onClick={() => navigate('/halls', { state: { selectedHall: hall.id } })}
                  >
                    Book Now
                  </button>
                  <button
                    className="bg-gray-500 text-white px-3 py-1 rounded text-sm"
                    onClick={() => setInput(`Modify search for ${hall.name}`)}
                  >
                    Modify
                  </button>
                </div>
              </div>,
              'bot'
            );
          });
          if (halls.length > 3) {
            addMessage(`And ${halls.length - 3} more options. Visit the halls page for all results.`, 'bot');
          }
        } else {
          addMessage('Sorry, no halls match your current requirements. Try adjusting capacity, date, or facilities.', 'bot');
        }
      });
    } else {
      // Ask for more information
      const missing = [];
      if (!parsed.capacity) missing.push('number of people');
      if (!parsed.date) missing.push('date');
      if (!parsed.eventType) missing.push('type of event');

      simulateTyping(() => {
        if (missing.length > 0) {
          addMessage(`Could you please provide more details? I need: ${missing.join(', ')}. For example: "I need a hall for 50 people tomorrow for a seminar"`, 'bot');
        } else {
          addMessage('I\'m here to help! Tell me what kind of hall you\'re looking for.', 'bot');
        }
      });
    }
  };

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled(!voiceEnabled);
    if (!voiceEnabled) {
      addMessage('Voice responses enabled!', 'bot');
    } else {
      addMessage('Voice responses disabled.', 'bot');
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    }
  };

  const quickSuggestions = ['Seminar', 'Meeting', 'Workshop', 'Available now'];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen && (
        <div className="relative">
          <button
            onClick={() => { setIsOpen(true); setHasNewMessages(false); }}
            className="bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 transition-all"
          >
            💬
          </button>
          {hasNewMessages && (
            <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs">
              !
            </div>
          )}
        </div>
      )}

      {isOpen && (
        <div className="bg-white border rounded-lg shadow-lg w-80 h-96 flex flex-col">
          <div className="bg-blue-500 text-white p-3 rounded-t-lg flex justify-between items-center">
            <h3 className="font-bold">Smart Hall Assistant</h3>
            <div className="flex gap-2">
              <button onClick={toggleVoice} className={`text-white ${voiceEnabled ? 'text-yellow-300' : ''}`}>
                🔊
              </button>
              <button onClick={() => setIsOpen(false)} className="text-white">✕</button>
            </div>
          </div>

          <div className="flex-1 p-3 overflow-y-auto">
            {messages.map((msg, idx) => (
              <div key={idx} className={`mb-2 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                <div className={`inline-block p-2 rounded max-w-xs ${msg.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && <div className="text-left mb-2"><div className="inline-block p-2 rounded bg-gray-200">Bot is typing...</div></div>}
            {isListening && <div className="text-left mb-2"><div className="inline-block p-2 rounded bg-red-200">🎤 Listening...</div></div>}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t">
            <div className="flex mb-2 flex-wrap">
              {quickSuggestions.map(sug => (
                <button
                  key={sug}
                  onClick={() => setInput(`I need a hall for a ${sug.toLowerCase()}`)}
                  className="bg-gray-200 px-2 py-1 rounded mr-2 mb-1 text-sm hover:bg-gray-300"
                >
                  {sug}
                </button>
              ))}
            </div>
            <div className="flex">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                className="flex-1 border rounded-l px-2 py-1"
                placeholder="Type or speak your message..."
              />
              <button
                onClick={startListening}
                className={`px-3 py-1 ${isListening ? 'bg-red-500' : 'bg-gray-500'} text-white`}
                disabled={!recognitionRef.current}
              >
                🎤
              </button>
              <button onClick={() => handleSend()} className="bg-blue-500 text-white px-3 py-1 rounded-r">Send</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;