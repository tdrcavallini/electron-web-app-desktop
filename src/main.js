const { app, BrowserWindow, Menu, shell, dialog } = require("electron");
const path = require("path");
const fs = require("fs");

// Configuration management
let config;

function loadConfig() {
  try {
    const configPath = path.join(__dirname, "..", "config.json");
    const configData = fs.readFileSync(configPath, "utf8");
    config = JSON.parse(configData);

    // Validate required fields
    if (!config.url) {
      throw new Error("Missing required 'url' field in config.json");
    }

    // Set default window options if not provided
    if (!config.windowOptions) {
      config.windowOptions = {
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
      };
    }
  } catch (error) {
    console.error("Configuration Error:", error.message);

    // Show error dialog and exit gracefully
    dialog.showErrorBox(
      "Configuration Error",
      `Failed to load configuration file:\n\n${error.message}\n\nPlease check your config.json file and try again.`
    );

    app.quit();
    return;
  }
}

// Keep a global reference of the window object
let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: config.windowOptions.width,
    height: config.windowOptions.height,
    minWidth: config.windowOptions.minWidth,
    minHeight: config.windowOptions.minHeight,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, "preload.js"),
      webSecurity: true,
    },
    icon: path.join(__dirname, "..", "assets", "icon.png"),
    titleBarStyle: "default",
    show: false,
  });

  // Load the Web App URL
  mainWindow.loadURL(config.url);

  // Show window when ready to prevent visual flash
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();

    // Focus on the window
    if (process.platform === "darwin") {
      app.dock.show();
    }
  });

  // Handle window closed
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  // Handle navigation to external sites
  mainWindow.webContents.on("will-navigate", (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    const configUrl = new URL(config.url);

    // Allow navigation within the same origin
    if (parsedUrl.origin !== configUrl.origin) {
      event.preventDefault();
      shell.openExternal(navigationUrl);
    }
  });

  // Handle certificate errors
  mainWindow.webContents.on(
    "certificate-error",
    (event, url, error, certificate, callback) => {
      // For localhost development, we might want to ignore certificate errors
      if (
        url.startsWith("http://localhost") ||
        url.startsWith("https://localhost")
      ) {
        event.preventDefault();
        callback(true);
      } else {
        callback(false);
      }
    }
  );

  // Development tools
  if (process.argv.includes("--dev")) {
    mainWindow.webContents.openDevTools();
  }
}

// Create application menu
function createMenu() {
  const template = [
    {
      label: "Web App",
      submenu: [
        {
          label: "About Web App Desktop",
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: "info",
              title: "About",
              message: "Web App Desktop",
              detail: `Version: ${app.getVersion()}\nElectron: ${
                process.versions.electron
              }\nNode: ${process.versions.node}`,
            });
          },
        },
        { type: "separator" },
        {
          label: "Reload",
          accelerator: "CmdOrCtrl+R",
          click: () => {
            if (mainWindow) {
              mainWindow.reload();
            }
          },
        },
        {
          label: "Force Reload",
          accelerator: "CmdOrCtrl+Shift+R",
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.reloadIgnoringCache();
            }
          },
        },
        { type: "separator" },
        {
          label: "Quit",
          accelerator: process.platform === "darwin" ? "Cmd+Q" : "Ctrl+Q",
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { label: "Undo", accelerator: "CmdOrCtrl+Z", role: "undo" },
        { label: "Redo", accelerator: "Shift+CmdOrCtrl+Z", role: "redo" },
        { type: "separator" },
        { label: "Cut", accelerator: "CmdOrCtrl+X", role: "cut" },
        { label: "Copy", accelerator: "CmdOrCtrl+C", role: "copy" },
        { label: "Paste", accelerator: "CmdOrCtrl+V", role: "paste" },
        { label: "Select All", accelerator: "CmdOrCtrl+A", role: "selectall" },
      ],
    },
    {
      label: "View",
      submenu: [
        {
          label: "Actual Size",
          accelerator: "CmdOrCtrl+0",
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.setZoomLevel(0);
            }
          },
        },
        {
          label: "Zoom In",
          accelerator: "CmdOrCtrl+Plus",
          click: () => {
            if (mainWindow) {
              const currentZoom = mainWindow.webContents.getZoomLevel();
              mainWindow.webContents.setZoomLevel(currentZoom + 0.5);
            }
          },
        },
        {
          label: "Zoom Out",
          accelerator: "CmdOrCtrl+-",
          click: () => {
            if (mainWindow) {
              const currentZoom = mainWindow.webContents.getZoomLevel();
              mainWindow.webContents.setZoomLevel(currentZoom - 0.5);
            }
          },
        },
        { type: "separator" },
        {
          label: "Toggle Developer Tools",
          accelerator:
            process.platform === "darwin" ? "Alt+Cmd+I" : "Ctrl+Shift+I",
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.toggleDevTools();
            }
          },
        },
      ],
    },
    {
      label: "Window",
      submenu: [
        { label: "Minimize", accelerator: "CmdOrCtrl+M", role: "minimize" },
        { label: "Close", accelerator: "CmdOrCtrl+W", role: "close" },
      ],
    },
  ];

  // macOS specific menu adjustments
  if (process.platform === "darwin") {
    template[0].submenu.splice(1, 0, {
      label: "Services",
      role: "services",
      submenu: [],
    });

    template[3].submenu = [
      { label: "Close", accelerator: "CmdOrCtrl+W", role: "close" },
      { label: "Minimize", accelerator: "CmdOrCtrl+M", role: "minimize" },
      { label: "Zoom", role: "zoom" },
      { type: "separator" },
      { label: "Bring All to Front", role: "front" },
    ];
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// App event handlers
app.whenReady().then(() => {
  loadConfig();
  createWindow();
  createMenu();

  app.on("activate", () => {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// Security: Prevent new window creation
app.on("web-contents-created", (event, contents) => {
  contents.on("new-window", (event, navigationUrl) => {
    event.preventDefault();
    shell.openExternal(navigationUrl);
  });
});

// Handle certificate errors globally
app.on(
  "certificate-error",
  (event, webContents, url, error, certificate, callback) => {
    if (
      url.startsWith("http://localhost") ||
      url.startsWith("https://localhost")
    ) {
      event.preventDefault();
      callback(true);
    } else {
      callback(false);
    }
  }
);

// Prevent navigation to external protocols
app.on("web-contents-created", (event, contents) => {
  contents.on("will-navigate", (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);

    if (parsedUrl.origin !== new URL(config.url).origin) {
      event.preventDefault();
    }
  });
});
