const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

const MODEL = "llama3";

function createWindow() {
    const win = new BrowserWindow({
        width: 900,
        height: 700,
        minWidth: 600,
        minHeight: 500,
        title: "Mega AI",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    win.loadFile("index.html");
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// IPC handler: renderer asks Ollama for a reply
ipcMain.handle("ollama:generate", async (event, prompt) => {
    try {
        const res = await globalThis.fetch("http://127.0.0.1:11434/api/generate", { // IPv4
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ model: MODEL, prompt })
        });

        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let finalText = "";

        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            for (let i = 0; i < lines.length - 1; i++) {
                const line = lines[i].trim();
                if (!line) continue;
                try {
                    const obj = JSON.parse(line);
                    if (obj.response) {
                        finalText += obj.response;
                        event.sender.send("ollama:chunk", obj.response);
                    }
                } catch {}
            }
            buffer = lines[lines.length - 1];
        }

        // process remaining buffer
        if (buffer.trim()) {
            try {
                const obj = JSON.parse(buffer.trim());
                if (obj.response) {
                    finalText += obj.response;
                    event.sender.send("ollama:chunk", obj.response);
                }
            } catch {}
        }

        return finalText;
    } catch (err) {
        console.error(err);
        return `❌ Error: ${err.message}`;
    }
});
