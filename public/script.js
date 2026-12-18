"use strict";

// ======================================
// EDUCATION HUB JAVASCRIPT
// ======================================

const currentYear = document.getElementById("currentYear");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


// ======================================
// LOAD AND SEARCH COURSES
// ======================================

const courseList = document.getElementById("courseList");
const searchInput = document.getElementById("searchInput");

let allCourses = [];

async function loadCourses() {
    if (!courseList) return;

    try {
        const response = await fetch("/api/courses");

        if (!response.ok) {
            throw new Error("Could not load courses.");
        }

        allCourses = await response.json();

        displayCourses(allCourses);

    } catch (error) {
        console.error("Course loading error:", error);

        courseList.textContent =
            "Courses could not be loaded. Please refresh the page.";
    }
}

function displayCourses(courses) {
    if (!courseList) return;

    courseList.replaceChildren();

    if (!courses.length) {
        courseList.textContent = "No courses found.";
        return;
    }

    courses.forEach((course) => {
        const card = document.createElement("article");
        card.className = "course-card";

        const title = document.createElement("h3");
        title.textContent = course.name;

        const fullForm = document.createElement("p");
        fullForm.textContent = course.fullForm;

        const description = document.createElement("p");
        description.textContent = course.description;

        description.style.marginTop = "10px";

        const subjects = document.createElement("p");
        subjects.textContent =
            "Subjects: " + course.subjects.join(", ");

        subjects.style.marginTop = "12px";

        const careers = document.createElement("p");
        careers.textContent =
            "Career options: " + course.careers.join(", ");

        careers.style.marginTop = "10px";

        card.append(
            title,
            fullForm,
            description,
            subjects,
            careers
        );

        courseList.appendChild(card);
    });
}

if (searchInput) {
    searchInput.addEventListener("input", () => {
        const query = searchInput.value.trim().toLowerCase();

        const filteredCourses = allCourses.filter((course) => {
            return (
                course.name.toLowerCase().includes(query) ||
                course.fullForm.toLowerCase().includes(query) ||
                course.description.toLowerCase().includes(query) ||
                course.subjects.join(" ").toLowerCase().includes(query)
            );
        });

        displayCourses(filteredCourses);
    });
}


// ======================================
// CHATBOT
// ======================================

const botForm = document.getElementById("botForm");
const botInput = document.getElementById("botInput");
const botMessages = document.getElementById("botMessages");

function addBotMessage(sender, text, className) {
    if (!botMessages) return;

    const message = document.createElement("div");
    message.className = "message " + className;

    const heading = document.createElement("strong");
    heading.textContent = sender;

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    message.append(heading, paragraph);

    botMessages.appendChild(message);

    botMessages.scrollTop = botMessages.scrollHeight;
}

if (botForm && botInput && botMessages) {

    botForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const question = botInput.value.trim();

        if (!question) return;

        addBotMessage(
            "You",
            question,
            "user-message"
        );

        botInput.value = "";
        botInput.disabled = true;

        try {
            const response = await fetch("/api/chatbot", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: question
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.reply || "Chatbot request failed."
                );
            }

            addBotMessage(
                "Education Hub Bot 🤖",
                data.reply,
                "bot-message"
            );

        } catch (error) {
            console.error("Chatbot error:", error);

            addBotMessage(
                "Education Hub Bot",
                "Sorry, I could not answer right now. Please try again.",
                "bot-message"
            );

        } finally {
            botInput.disabled = false;
            botInput.focus();
        }
    });

}


// ======================================
// REAL-TIME STUDENT CHAT
// ======================================

const chatForm = document.getElementById("chatForm");
const usernameInput = document.getElementById("username");
const messageInput = document.getElementById("messageInput");
const messagesContainer = document.getElementById("messages");
const connectionStatus = document.getElementById("connectionStatus");

function displayCommunityMessage(message) {
    if (!messagesContainer) return;

    const welcome = messagesContainer.querySelector(".welcome-message");

    if (welcome) {
        welcome.remove();
    }

    const box = document.createElement("div");
    box.className = "message";

    const username = document.createElement("strong");
    username.textContent = message.username;

    const text = document.createElement("p");
    text.textContent = message.text;

    const time = document.createElement("small");

    time.textContent = new Date(
        message.createdAt || Date.now()
    ).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });

    box.append(username, text, time);

    messagesContainer.appendChild(box);

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

if (
    chatForm &&
    usernameInput &&
    messageInput &&
    messagesContainer
) {

    if (typeof io !== "function") {
        if (connectionStatus) {
            connectionStatus.textContent = "Socket.IO unavailable";
        }

        console.error(
            "Socket.IO client could not load. Check the script tag in index.html."
        );

    } else {

        const socket = io();

        socket.on("connect", () => {
            console.log("Connected to real-time chat.");

            if (connectionStatus) {
                connectionStatus.textContent = "Connected";
                connectionStatus.classList.add("connected");
            }
        });

        socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error.message);

            if (connectionStatus) {
                connectionStatus.textContent = "Connection error";
                connectionStatus.classList.remove("connected");
            }
        });

        socket.on("disconnect", () => {
            if (connectionStatus) {
                connectionStatus.textContent = "Disconnected";
                connectionStatus.classList.remove("connected");
            }
        });

        socket.on("chat history", (history) => {
            messagesContainer.replaceChildren();

            if (!history || history.length === 0) {
                const welcome = document.createElement("p");

                welcome.className = "welcome-message";
                welcome.textContent =
                    "Welcome! Start a conversation.";

                messagesContainer.appendChild(welcome);

                return;
            }

            history.forEach(displayCommunityMessage);
        });

        socket.on("chat message", (message) => {
            displayCommunityMessage(message);
        });

        chatForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const username = usernameInput.value.trim();
            const text = messageInput.value.trim();

            if (!username || !text) {
                alert("Please enter your name and message.");
                return;
            }

            if (!socket.connected) {
                alert(
                    "Chat is disconnected. Please wait and try again."
                );

                return;
            }

            socket.emit("chat message", {
                username: username,
                text: text
            });

            messageInput.value = "";
            messageInput.focus();
        });

    }
}


// ======================================
// INITIALIZE WEBSITE
// ======================================

loadCourses();