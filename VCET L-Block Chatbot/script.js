
 // ======================================================
 // VCET L-BLOCK CHATBOT
 // Local AI: Ollama + Qwen 2.5 1.5B
 // ======================================================


// ---------------- KNOWLEDGE BASE ----------------

const knowledgeBase = {
    "GROUND FLOOR": {
        "L001": {
            name: "HOD Room / S&H Department",
            description: "In ground floor your first room..."
        },
        "L002": {
            name: "Electrical Machines Lab",
            description: "next to HOD room..."
        },
        "L004": {
            name: "Chemistry Laboratory ground floor",
            description: "In ground floor near the mainstairs 2..."
        },
        "L006": {
            name: "COE Office",
            description: "next to the ground floor lift..."
        },
        "L007": {
            name: "Boys Washroom",
            description: "From the end of ground floor corridor take left..."
        },
        "L008": {
            name: "Girls Washroom",
            description: "It's in the end of ground floor corridor..."
        },
        "Lift": {
            name: "Lift",
            description: "walk through the amenity centre you'll see a slanting slope where the ground floor lift is located..."
        },
        "Cafeteria": {
            name: "Cafeteria",
            description: "Behind amenity center(xerox centre)..."
        }
    },

    "FIRST FLOOR": {
        "L101": {
            name: "EEE",
            description: "From mainstairs 1 your left dead end will be...."
        },
        "L102": {
            name: "IT A",
            description: "From mainstairs1 your left second room..."
        },
        "L103": {
            name: "IT B",
            description: "straight to mainstairs 1..."
        },
        "L105": {
            name: "Civil",
            description: "From first floor notice board your left dead end..."
        },
        "L106": {
            name: "AIDS A",
            description: "From first floor notice board your left first room..."
        },
        "L107": {
            name: "AIDS B",
            description: "From mainstairs2 your right second room..."
        },
        "L108": {
            name: "Mechanical class",
            description: "From mainstairs2 first floor right dead end..."
        },
        "L110": {
            name: "Examination Cell",
            description: "From first floor lift your right first room"
        },
        "L111": {
            name: "ECE A",
            description: "From first floor lift your left first room..."
        },
        "L112": {
            name: "ECE B",
            description: "From first floor lift your left second room..."
        },
        "L113": {
            name: "ECE C",
            description: "From first floor lift your left third room..."
        },
        "L115": {
            name: "Ladies Toilet",
            description: "Behind the drinking water corner..."
        },
        "Gents Toilet": {
            name: "Gents Toilet",
            description: "From mainstairs2 your first left to drinking water centre will be...."
        },
        "Dept. of Mathematics": {
            name: "Dept. of Mathematics",
            description: "From mainstairs1 right second room.."
        }
    },

    "SECOND FLOOR": {
        "L201": {
            name: "Seminar Halls",
            description: "From mainstairs1 second floor left dead end..."
        },
        "L202": {
            name: "Seminar Halls",
            description: "From mainstairs1 second floor left dead end..."
        },
        "L203": {
            name: "Department of English",
            description: "straight to the mainstairs1..."
        },
        "L204": {
            name: "Department of Chemistry",
            description: "From mainstairs1 your right second room..."
        },
        "L205": {
            name: "Department of Physics",
            description: "From drinking water corner your left third room..."
        },
        "L206": {
            name: "Mathematics Research Centre",
            description: "From drinking water corner your second left room..."
        },
        "L207": {
            name: "Language Lab",
            description: "From notice board near main stairs2 your left first room..."
        },
        "L208": {
            name: "Computer Centre 1",
            description: "From notice board near main stairs2 your right first room..."
        },
        "L209": {
            name: "Computer Centre 2",
            description: "From Notice board near main stairs2 your right second room..."
        },
        "L210": {
            name: "Valuation Hall",
            description: "from second floor lift your right first room..."
        },
        "L211": {
            name: "MDE",
            description: "from second floor lift your left first room..."
        },
        "L212": {
            name: "BME A",
            description: "from second floor lift your second left room..."
        },
        "L213": {
            name: "BME B",
            description: "from second floor lift your third left room..."
        },
        "L214": {
            name: "Ladies Toilet",
            description: "left to drinking water corner and also the another washroom is behind the drinking water corner..."
        },
        "L215": {
            name: "Ladies Toilet",
            description: "left to drinking water corner and also the another washroom is behind the drinking water corner..."
        }
    },

    "THIRD FLOOR": {
        "L301": {
            name: "CSE A",
            description: "dead left end of third floor..."
        },
        "L302": {
            name: "CSE B",
            description: "mainstairs1 left second room..."
        },
        "L303": {
            name: "CSE C",
            description: "straight to mainstairs1..."
        },
        "L304": {
            name: "AIML",
            description: "mainstairs1 right second room..."
        },
        "L309": {
            name: "Boys Toilet",
            description: "Behind the drinking water center..."
        },
        "L310": {
            name: "Ladies Toilet",
            description: "left to drinking water corner..."
        },
        "Chemistry lab third floor": {
            name: "Chemistry lab third floor",
            description: "straight to mainstairs2..."
        },
        "Physics lab": {
            name: "Physics lab",
            description: "From mainstairs2 right second room..."
        }
    }
};


// ---------------- TEXT NORMALIZATION ----------------

function normalizeMessage(message) {
    return message
        .toLowerCase()
        .replace(/[^\w\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}


// ---------------- GREETING DETECTION ----------------

function getGreetingResponse(message) {
    const text = normalizeMessage(message);

    const greetings = [
        "hi",
        "hello",
        "hey",
        "hii",
        "hiii",
        "heyy",
        "good morning",
        "good afternoon",
        "good evening",
        "vanakkam",
        "vanakam"
    ];

    if (!greetings.some(greeting =>
        text === greeting || text.startsWith(greeting + " ")
    )) {
        return null;
    }

    const hour = new Date().getHours();

    if (hour < 12) {
        return "Good morning nanba! 😊 How can I help you?";
    }

    if (hour < 17) {
        return "Good afternoon nanba! 😊 What can I help you find?";
    }

    return "Good evening nanba! 😊 How can I help you?";
}


// ---------------- ROOM SEARCH ----------------

function findRoomInfo(message) {
    const text = normalizeMessage(message);

    for (const floor in knowledgeBase) {
        for (const code in knowledgeBase[floor]) {
            const room = knowledgeBase[floor][code];

            const normalizedCode = normalizeMessage(code);
            const normalizedName = normalizeMessage(room.name);

            if (
                text.includes(normalizedCode) ||
                text.includes(normalizedName)
            ) {
                return {
                    name: room.name,
                    code: code,
                    floor: floor,
                    description: room.description
                };
            }
        }
    }

    return null;
}


// ---------------- ROOM ANSWER ----------------

function formatRoomAnswer(room) {
    return `${room.name} (${room.code}) is located on the ${room.floor.toLowerCase()}.

Location details: ${room.description}

Hope this helps, nanba!`;
}


// ---------------- FLOOR DETECTION ----------------

function identifyFloor(message) {
    const text = normalizeMessage(message);

    const room = findRoomInfo(message);

    if (room) {
        return room.floor;
    }

    if (
        text.includes("ground floor") ||
        text.includes("groundfloor")
    ) {
        return "GROUND FLOOR";
    }

    if (
        text.includes("first floor") ||
        text.includes("1st floor")
    ) {
        return "FIRST FLOOR";
    }

    if (
        text.includes("second floor") ||
        text.includes("2nd floor")
    ) {
        return "SECOND FLOOR";
    }

    if (
        text.includes("third floor") ||
        text.includes("3rd floor")
    ) {
        return "THIRD FLOOR";
    }

    return null;
}


// ---------------- DRINKING WATER DETECTION ----------------

function isWaterQuestion(message) {
    const text = normalizeMessage(message);

    const keywords = [
        "water",
        "drinking water",
        "water point",
        "water facility",
        "thanni",
        "tanni",
        "tanneer",
        "tannir"
    ];

    return keywords.some(keyword => text.includes(keyword));
}


// ---------------- DRINKING WATER ANSWER ----------------

function getWaterResponse(message) {
    const floor = identifyFloor(message);

    if (floor) {
        return `Yes nanba! Drinking water is available on every floor of the VCET L-Block.

You can check around the staircase on the ${floor.toLowerCase()}. The drinking water point may be located nearby. 😊`;
    }

    return `Yes nanba! Drinking water is available on every floor of the VCET L-Block.

You can check around the staircases on your floor. The drinking water point may be located nearby. 😊`;
}


// ---------------- LOCAL AI CONNECTION ----------------

async function askLocalAI(message) {
    try {
const response = await fetch("http://localhost:5001/api/chat", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                messages: [
                    {
                        role: "user",
                        content: `
You are the VCET L-Block student assistant.

KNOWLEDGE BASE:
${JSON.stringify(knowledgeBase, null, 2)}

STUDENT QUESTION:
${message}

INSTRUCTIONS:

1. Understand informal English, Tanglish and Tamil-English mixed sentences.
2. Understand spelling mistakes and imperfect voice transcripts.
3. Understand the student's actual intention.
4. Answer naturally and directly.
5. Use "nanba" naturally when appropriate.
6. Do not greet the student for every question.
7. Use only the supplied knowledge base for VCET locations.
8. Never invent room numbers, floors, directions or facilities.
9. If information is missing, clearly say that it is not available.
10. Keep answers simple and useful for students.

Your priority is to understand the student and provide accurate answers.
`
                    }
                ]
            })
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.status}`);
        }

        const data = await response.json();

        return data.choices[0].message.content.trim();

    } catch (error) {
        console.error("Local AI error:", error);

        return "Sorry nanba, the chatbot is temporarily unavailable. Please try again.";
    }
}


// ---------------- MAIN RESPONSE FUNCTION ----------------

async function getResponse(message) {

    // 1. Greeting response
    const greetingResponse = getGreetingResponse(message);

    if (greetingResponse) {
        return greetingResponse;
    }

    // 2. Drinking water questions
    if (isWaterQuestion(message)) {
        return getWaterResponse(message);
    }

    // 3. Direct room lookup
    const room = findRoomInfo(message);

    if (room) {
        return formatRoomAnswer(room);
    }

    // 4. Other questions go to local AI
    return await askLocalAI(message);
}


// ---------------- SPEECH RECOGNITION ----------------

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = SpeechRecognition
    ? new SpeechRecognition()
    : null;

if (recognition) {
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
} else {
    console.error("Speech recognition is not supported.");
}


// ---------------- SPEECH SYNTHESIS ----------------

const synth = window.speechSynthesis;


// ---------------- DOM ELEMENTS ----------------

const chatMessages = document.getElementById("chat-messages");
const userInput = document.getElementById("user-input");
const voiceBtn = document.getElementById("voice-btn");
const sendBtn = document.getElementById("send-btn");


// ---------------- ADD MESSAGE ----------------

function addMessage(message, isUser = false) {

    const messageDiv = document.createElement("div");

    messageDiv.className =
        `message ${isUser ? "user-message" : "bot-message"}`;

    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}


// ---------------- TEXT TO SPEECH ----------------

function speak(text) {

    if (!synth) {
        console.error("Speech synthesis is not supported.");
        return;
    }

    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.volume = 1;

    const setVoiceAndSpeak = () => {

        const voices = synth.getVoices();

        const preferredVoice = voices.find(voice =>
            voice.name.includes("Female") ||
            voice.name.includes("Zira") ||
            voice.name.includes("Google US English")
        ) || voices[0];

        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        synth.speak(utterance);
    };

    const voices = synth.getVoices();

    if (voices.length > 0) {
        setVoiceAndSpeak();
    } else {
        synth.addEventListener(
            "voiceschanged",
            setVoiceAndSpeak,
            { once: true }
        );
    }
}


// ---------------- SEND MESSAGE ----------------

async function sendMessage(message) {

    if (!message || !message.trim()) {
        return;
    }

    addMessage(message, true);

    userInput.value = "";

    try {

        const response = await getResponse(message);

        setTimeout(() => {
            addMessage(response);
            speak(response);
        }, 500);

    } catch (error) {

        console.error("Error getting response:", error);

        const errorMessage =
            "The chatbot is temporarily unavailable. Please try again later.";

        addMessage(errorMessage);
        speak(errorMessage);
    }
}


// ---------------- EVENT LISTENERS ----------------

sendBtn.addEventListener("click", () => {
    sendMessage(userInput.value);
});


userInput.addEventListener("keypress", (event) => {

    if (event.key === "Enter") {
        sendMessage(userInput.value);
    }
});


// ---------------- VOICE BUTTON ----------------

voiceBtn.addEventListener("click", () => {

    if (!recognition) {
        alert("Speech recognition is not supported in this browser.");
        return;
    }

    try {

        recognition.start();

        voiceBtn.textContent = "🎙️";
        voiceBtn.disabled = true;

    } catch (error) {

        console.error("Speech recognition error:", error);

        alert("Unable to start speech recognition. Please check microphone permissions.");

        voiceBtn.textContent = "🎤";
        voiceBtn.disabled = false;
    }
});


// ---------------- VOICE RECOGNITION EVENTS ----------------

if (recognition) {

    recognition.onresult = (event) => {

        const transcript = event.results[0][0].transcript;

        userInput.value = transcript;

        sendMessage(transcript);
    };


    recognition.onend = () => {

        voiceBtn.textContent = "🎤";
        voiceBtn.disabled = false;
    };


    recognition.onerror = (event) => {

        console.error("Speech recognition error:", event.error);

        voiceBtn.textContent = "🎤";
        voiceBtn.disabled = false;

        alert("Speech recognition failed. Please check your microphone permissions.");
    };
}


// ---------------- INITIAL GREETING ----------------
// ORIGINAL INITIAL GREETING - DO NOT CHANGE

setTimeout(() => {

    const greeting = "Heyy nanba!!! I'm here to make your VCET journey easier. How can I support you today?";

    addMessage(greeting);

    speak(greeting);

}, 1000);
