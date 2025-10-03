const MODEL = "llama3";

document.addEventListener("DOMContentLoaded", () => {
    const messagesDiv = document.getElementById("messages");
    const userInput = document.getElementById("userInput");
    const sendBtn = document.getElementById("sendBtn");
    const clearBtn = document.getElementById("clearBtn");

    function addMessage(content = "", type = "ai") {
        const msg = document.createElement("div");
        msg.className = `message ${type}`;
        msg.innerHTML = content;
        messagesDiv.appendChild(msg);
        messagesDiv.scrollTop = messagesDiv.scrollHeight;
        return msg;
    }

    async function sendMessage() {
        const prompt = userInput.value.trim();
        if (!prompt) return;

        addMessage(prompt, "user");
        userInput.value = "";

        const aiBubble = addMessage("", "ai");

        // Listen for streaming chunks
        window.ollamaAPI.onChunk((chunk) => {
            aiBubble.innerHTML += chunk;
            messagesDiv.scrollTop = messagesDiv.scrollHeight;
        });

        // Invoke Ollama
        await window.ollamaAPI.generate(prompt);
    }

    sendBtn.addEventListener("click", sendMessage);
    userInput.addEventListener("keypress", e => {
        if (e.key === "Enter") sendMessage();
    });
    clearBtn.addEventListener("click", () => (messagesDiv.innerHTML = ""));
});
