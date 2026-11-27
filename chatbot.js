const API_KEY = "AQ.Ab8RN6JLkRblvYBdf_h3s6N0uIKJAXbvKfO0vn_HrdjUwABpqA";

const API_URL =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

let chatHistory = [];
let isSending = false;


// Send Message Function
const sendMessage = async () => {

    const inputBox = document.getElementById("inputbox");
    const sendButton = document.querySelector(".sendbutton");

    const userInput = inputBox.value.trim();

    if (userInput === "" || isSending) return;

    // Add user input to chat history
    chatHistory.push({
        role: "user",
        parts: [{ text: userInput }]
    });

    // Display user message
    displayMessage(userInput, "user");

    // Clear input box
    inputBox.value = "";

    isSending = true;
    sendButton.disabled = true;

    try {

        // Send request to Gemini API
        const response = await fetch(API_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": API_KEY
            },

            body: JSON.stringify({
                contents: chatHistory
            })
        });

        const data = await response.json();

        // Check API response
        if (!response.ok) {
            throw new Error(
                data.error?.message || `HTTP Error: ${response.status}`
            );
        }

        // Extract bot response
        const botReply = data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("");

        if (!botReply) {
            throw new Error(
                "Gemini returned an empty response."
            );
        }

        // Add bot response to chat history
        chatHistory.push({
            role: "model",
            parts: [{ text: botReply }]
        });

        // Display bot response
        displayMessage(botReply, "bot");

    }

    catch (error) {

        console.error("Gemini API Error:", error);

        // Remove failed user message from history
        chatHistory.pop();

        // Display error message
        displayMessage(
            "Sorry, something went wrong: " + error.message,
            "bot"
        );

    }

    finally {

        isSending = false;
        sendButton.disabled = false;

        inputBox.focus();

    }

};


// Display Message Function
const displayMessage = (message, sender) => {

    const chatWindow = document.getElementById("chatWindow");

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message");
    messageDiv.classList.add(`${sender}-message`);

    // Display message safely
    messageDiv.textContent = message;

    chatWindow.appendChild(messageDiv);

    // Scroll to bottom
    chatWindow.scrollTop = chatWindow.scrollHeight;

};


// Reset Chat Function
const resetChat = () => {

    const resetButton = document.querySelector(".resetChat");

    // Add rotation animation
    resetButton.classList.add("rotate");

    setTimeout(() => {
        resetButton.classList.remove("rotate");
    }, 500);

    // Clear chat history
    chatHistory = [];

    // Clear chat window
    document.getElementById("chatWindow").innerHTML = "";

};


// Event Listeners

// Send message using Enter key
document.getElementById("inputbox").addEventListener("keydown", (e) => {

    if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
    }

});


// Send button event
document.querySelector(".sendbutton")
    .addEventListener("click", sendMessage);


// Reset button event
document.querySelector(".resetChat")
    .addEventListener("click", resetChat);





