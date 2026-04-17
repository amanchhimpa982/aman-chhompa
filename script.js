const SARVAM_API_KEY = "sk_1jsx0i3z_gD8C8lkXWAOUY5D2DG2aO0nM";   // ←←← yahan apni key daal

const chatBox = document.getElementById("chat-box");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

let conversationHistory = [];   // conversation yaad rahegi

function addMessage(text, type) {
    const div = document.createElement("div");
    div.classList.add("message", type);
    div.textContent = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    let message = userInput.value.trim();
    if (!message) return;

    addMessage(message, "user");
    conversationHistory.push({ role: "user", content: message });
    userInput.value = "";

    const typing = document.createElement("div");
    typing.classList.add("message", "bot");
    typing.textContent = "Soch raha hoon...";
    chatBox.appendChild(typing);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const res = await fetch("https://api.sarvam.ai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "api-subscription-key": SARVAM_API_KEY   // Sarvam ke liye yeh header zaroori hai
            },
            body: JSON.stringify({
                model: "sarvam-30b",        // Best for most users (fast + powerful + Indic languages)
                // model: "sarvam-105b",    // agar aur powerful chahiye (zyada tokens + better reasoning)
                messages: conversationHistory,
                temperature: 0.7,
                max_tokens: 1000
            })
        });

        if (!res.ok) {
            throw new Error(`HTTP error! Status: ${res.status}`);
        }

        const data = await res.json();
        typing.remove();

        const botReply = data.choices?.[0]?.message?.content?.trim();
        if (botReply) {
            addMessage(botReply, "bot");
            conversationHistory.push({ role: "assistant", content: botReply });
        } else {
            addMessage("Kuch response nahi mila. Key sahi daali hai?", "bot");
        }
    } catch (err) {
        typing.remove();
        console.error(err);
        addMessage("Error: " + err.message + "\n\nSarvam API key sahi hai? Free credits check karo dashboard mein.", "bot");
    }
}

// Event listeners
sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
});

// Welcome message
window.onload = () => {
    addMessage("Namaste! Main aman chhimpa ka Chatbot hoon (Indian LLM). Hindi, Hinglish, English sab mein baat kar sakta hoon. Kya puchhna hai aaj? 🔥", "bot");
};