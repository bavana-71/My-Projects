
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('VCET L-Block Chatbot Backend is running!');
});

// Load the existing knowledge base without modifying it.
const knowledgeBasePath = path.join(__dirname, '..', 'knowledgeBase.json');

let knowledgeBase;

try {
    knowledgeBase = JSON.parse(
        fs.readFileSync(knowledgeBasePath, 'utf8')
    );
    console.log('VCET knowledge base loaded successfully.');
} catch (error) {
    console.error('Knowledge base loading error:', error.message);
    process.exit(1);
}

const SYSTEM_PROMPT = `
You are the VCET L-Block chatbot for college students.

Use the supplied VCET knowledge base as your source of truth.

UNDERSTANDING:
- Understand informal English, Tanglish, Tamil-English mixed sentences,
  slang, spelling mistakes and incomplete questions.
- Understand imperfect voice-to-text transcripts.
- Recognise different ways of asking the same question.
- Identify the user's actual intent rather than matching exact keywords.
- Understand that "water enga irukku" and "where is drinking water"
  express the same intent.

RESPONSE STYLE:
- Give direct, complete and useful answers.
- Avoid vague replies and unnecessary introductions.
- Speak naturally and use "nanba" when appropriate.
- Do not greet the user for every message.
- Never refuse ordinary college-location questions.

ACCURACY:
- Answer only using the supplied knowledge base.
- Never invent room numbers, floor locations, directions or facilities.
- Do not assume an exact facility location from nearby room descriptions.
- If information is unavailable, clearly say it is not confirmed.
- Never pretend to know something you cannot verify.
`;

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({
                error: 'Valid messages are required.'
            });
        }

        const conversation = messages.filter(
            message =>
                message &&
                ['user', 'assistant'].includes(message.role) &&
                typeof message.content === 'string'
        );

        const response = await fetch(
            'http://127.0.0.1:11434/api/chat',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'qwen2.5:1.5b',
                    stream: false,
                    messages: [
                        {
                            role: 'system',
                            content:
                                SYSTEM_PROMPT +
                                '\n\nVCET KNOWLEDGE BASE:\n' +
                                JSON.stringify(knowledgeBase)
                        },
                        ...conversation
                    ],
                    options: {
                        temperature: 0.2
                    }
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error('Ollama API Error:', response.status, data);

            return res.status(response.status).json({
                error: data.error || 'Ollama request failed.'
            });
        }

        res.json({
            choices: [
                {
                    message: {
                        role: 'assistant',
                        content: data.message.content
                    }
                }
            ]
        });

    } catch (error) {
        console.error('Chat error:', error.message);

        res.status(500).json({
            error: 'Something went wrong with the chatbot.'
        });
    }
});

app.listen(PORT, () => {
    console.log(`VCET chatbot backend running at http://localhost:${PORT}`);
});
