require("dotenv").config();

const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ======================================
// COURSE INFORMATION
// ======================================

const courses = [
    {
        name: "MPC",
        fullForm: "Mathematics, Physics and Chemistry",
        description:
            "MPC is an Intermediate stream for students interested in mathematics, physics, chemistry, science and technology.",
        subjects: [
            "Mathematics",
            "Physics",
            "Chemistry"
        ],
        careers: [
            "Engineering",
            "Computer Science",
            "Data Science",
            "Architecture",
            "Research"
        ]
    },
    {
        name: "BiPC",
        fullForm: "Biology, Physics and Chemistry",
        description:
            "BiPC is an Intermediate stream for students interested in biology, healthcare and life sciences.",
        subjects: [
            "Botany",
            "Zoology",
            "Physics",
            "Chemistry"
        ],
        careers: [
            "Medicine",
            "Nursing",
            "Pharmacy",
            "Biotechnology",
            "Agriculture",
            "Life Sciences"
        ]
    },
    {
        name: "CEC",
        fullForm: "Civics, Economics and Commerce",
        description:
            "CEC is a stream for students interested in commerce, economics, business and management.",
        subjects: [
            "Civics",
            "Economics",
            "Commerce"
        ],
        careers: [
            "B.Com",
            "BBA",
            "Banking",
            "Accounting",
            "Business Management"
        ]
    },
    {
        name: "HEC",
        fullForm: "History, Economics and Civics",
        description:
            "HEC is a stream for students interested in history, society, economics and government.",
        subjects: [
            "History",
            "Economics",
            "Civics"
        ],
        careers: [
            "BA",
            "Law",
            "Teaching",
            "Public Administration",
            "Social Sciences"
        ]
    },
    {
        name: "Polytechnic",
        fullForm: "Diploma-level technical education",
        description:
            "Polytechnic provides technical education, practical learning and diploma courses in different branches.",
        subjects: [
            "Engineering fundamentals",
            "Practical laboratory work",
            "Branch-specific technical subjects"
        ],
        careers: [
            "Diploma Engineer",
            "Technician",
            "Technical Assistant",
            "Further engineering studies, subject to eligibility"
        ]
    },
    {
        name: "ITI",
        fullForm: "Industrial Training Institute",
        description:
            "ITI provides vocational and trade-based training with a focus on practical skills.",
        subjects: [
            "Trade theory",
            "Practical training",
            "Workshop skills",
            "Safety procedures"
        ],
        careers: [
            "Electrician",
            "Fitter",
            "Welder",
            "Mechanic",
            "Technician",
            "Apprenticeship opportunities"
        ]
    }
];

// ======================================
// COURSE API
// ======================================

app.get("/api/courses", (req, res) => {
    res.json(courses);
});

// ======================================
// CHATBOT LOGIC
// ======================================

function getBotReply(question) {
    const text = question.trim().toLowerCase();

    if (!text) {
        return "Please type a question.";
    }

    if (
        /\b(hi|hello|hey|namaste)\b/.test(text)
    ) {
        return (
            "Hello! Welcome to Education Hub! 🎓\n\n" +
            "I can guide you about MPC, BiPC, CEC, HEC, " +
            "Polytechnic and ITI.\n\n" +
            "Which course would you like to know about?"
        );
    }

    if (
        text.includes("thank")
    ) {
        return "You're welcome! 😊 Ask me another question about courses or careers.";
    }

    if (
        text.includes("your name") ||
        text.includes("who are you")
    ) {
        return "I am the Education Hub chatbot. I help students learn about courses, subjects and possible career paths.";
    }

    // Course matching
    let course = null;

    if (
        text.includes("polytechnic") ||
        /\bdiploma\b/.test(text)
    ) {
        course = courses.find(
            item => item.name === "Polytechnic"
        );
    } else if (
        /\bbipc\b/.test(text) ||
        text.includes("biology")
    ) {
        course = courses.find(
            item => item.name === "BiPC"
        );
    } else if (
        /\bmpc\b/.test(text) ||
        text.includes("mathematics")
    ) {
        course = courses.find(
            item => item.name === "MPC"
        );
    } else if (
        /\bcec\b/.test(text) ||
        text.includes("commerce")
    ) {
        course = courses.find(
            item => item.name === "CEC"
        );
    } else if (
        /\bhec\b/.test(text) ||
        text.includes("history")
    ) {
        course = courses.find(
            item => item.name === "HEC"
        );
    } else if (
        /\biti\b/.test(text) ||
        text.includes("industrial training")
    ) {
        course = courses.find(
            item => item.name === "ITI"
        );
    }

    if (course) {
        return (
            "🎓 " + course.name + "\n\n" +
            "Full Form:\n" + course.fullForm + "\n\n" +
            "About this course:\n" + course.description + "\n\n" +
            "Subjects:\n" +
            course.subjects.map(item => "• " + item).join("\n") +
            "\n\nPossible Career Paths:\n" +
            course.careers.map(item => "• " + item).join("\n") +
            "\n\nRemember: Career eligibility and entrance requirements " +
            "depend on the specific course and institution."
        );
    }

    if (
        text.includes("best course") ||
        text.includes("which course") ||
        text.includes("choose a course") ||
        text.includes("what should i study")
    ) {
        return (
            "I can help you compare courses! 😊\n\n" +
            "Please tell me:\n" +
            "1. Which subjects do you like?\n" +
            "2. Are you interested in technology, healthcare, business " +
            "or practical technical work?\n" +
            "3. What is your future career goal?\n\n" +
            "I will help you explore suitable options."
        );
    }

    if (
        text.includes("career") ||
        text.includes("jobs") ||
        text.includes("future")
    ) {
        return (
            "Your career depends on your interests, skills and eligibility.\n\n" +
            "You can explore careers in engineering, healthcare, business, " +
            "law, science and technical trades.\n\n" +
            "Tell me which course you are studying, and I can explain " +
            "related career options."
        );
    }

    if (
        text.includes("subjects") ||
        text.includes("subject")
    ) {
        return (
            "I can explain subjects for MPC, BiPC, CEC, HEC, " +
            "Polytechnic or ITI.\n\n" +
            "Please type the course name, for example: MPC."
        );
    }

    return (
        "I'm your Education Hub assistant! 🤖\n\n" +
        "Try asking:\n" +
        "• Tell me about MPC\n" +
        "• What is BiPC?\n" +
        "• Explain CEC subjects\n" +
        "• What careers are possible after HEC?\n" +
        "• Tell me about Polytechnic\n" +
        "• What is ITI?\n" +
        "• Help me choose a course"
    );
}

// Chatbot endpoint
app.post("/api/chatbot", (req, res) => {
    const question = req.body?.message;

    if (
        typeof question !== "string" ||
        !question.trim()
    ) {
        return res.status(400).json({
            reply: "Please type your question."
        });
    }

    res.json({
        reply: getBotReply(question)
    });
});

// ======================================
// REAL-TIME CHAT
// ======================================

// Messages are stored in memory for this version.
const messages = [];

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    // Send recent chat history to a new user.
    socket.emit("chat history", messages);

    socket.on("chat message", (data) => {
        if (
            !data ||
            typeof data.username !== "string" ||
            typeof data.text !== "string"
        ) {
            return;
        }

        const username = data.username.trim().slice(0, 30);
        const text = data.text.trim().slice(0, 1000);

        if (!username || !text) {
            return;
        }

        const message = {
            username,
            text,
            createdAt: new Date().toISOString()
        };

        messages.push(message);

        // Keep only the latest 50 messages.
        if (messages.length > 50) {
            messages.shift();
        }

        // Broadcast to all connected users.
        io.emit("chat message", message);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

// ======================================
// SERVER STATUS
// ======================================

app.get("/api/status", (req, res) => {
    res.json({
        status: "running",
        chatbot: "available",
        realTimeChat: "available"
    });
});

// ======================================
// START SERVER
// ======================================

server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
        console.error(
            `Port ${PORT} is already in use. Stop the other server first.`
        );
    } else {
        console.error("Server error:", error);
    }

    process.exitCode = 1;
});

server.listen(PORT, () => {
    console.log(
        `Education Hub is running at http://localhost:${PORT}`
    );
});