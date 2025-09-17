const { contextBridge, ipcRenderer } = require("electron");

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld("electronAPI", {
  // Example methods that can be used by the renderer process
  // You can add more methods here as needed for your web application integration

  // Get app version
  getVersion: () => ipcRenderer.invoke("app:getVersion"),

  // Platform information
  getPlatform: () => process.platform,

  // Window controls (if needed)
  minimize: () => ipcRenderer.invoke("window:minimize"),
  maximize: () => ipcRenderer.invoke("window:maximize"),
  close: () => ipcRenderer.invoke("window:close"),

  // Theme detection (for dark/light mode)
  getTheme: () => ipcRenderer.invoke("theme:get"),
  onThemeChange: (callback) => ipcRenderer.on("theme:changed", callback),

  // Notification support
  showNotification: (title, body) =>
    ipcRenderer.invoke("notification:show", { title, body }),
});

// Log that preload script has loaded
console.log("Web App Desktop preload script loaded");

// Prevent the renderer process from accessing Node.js APIs
delete window.require;
delete window.exports;
delete window.module;
