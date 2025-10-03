const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ollamaAPI", {
    generate: (prompt) => ipcRenderer.invoke("ollama:generate", prompt),
    onChunk: (callback) => ipcRenderer.on("ollama:chunk", (event, chunk) => callback(chunk))
});
