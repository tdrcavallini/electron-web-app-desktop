# Web App Desktop

A generic macOS desktop application wrapper for web applications built with Electron. This project serves as a personal study repository to explore Electron development, desktop app packaging, and cross-platform application distribution.

> **Note**: This is a learning project created for educational purposes and personal experimentation with Electron framework.

## Features

- Native macOS application for any web application
- Configurable URL through `config.json`
- Security-focused with context isolation
- Native macOS menu integration
- Automatic external link handling
- Zoom controls and keyboard shortcuts
- Development mode support

## Installation

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   ```

## Configuration

Edit the `config.json` file to customize your web application URL and window settings:

```json
{
  "url": "http://localhost:3080",
  "windowOptions": {
    "width": 1200,
    "height": 800,
    "minWidth": 800,
    "minHeight": 600
  }
}
```

## Development

To run in development mode:
```bash
npm run dev
```

This will open the application with developer tools enabled.

## 📋 Available Scripts
- `npm start` - Start the application
- `npm run dev` - Start with developer tools
- `npm run test` - Test configuration and connectivity
- `npm run build:mac` - Build macOS distribution
- `npm run clean` - Clean build files and dependencies
- `npm run setup` - Fresh install and test

## Building
To build the application for distribution:

```bash
# Build for macOS
npm run build:mac

# Or build for all configured platforms
npm run build
```

The built application will be available in the `dist` folder.

## Security

This application implements several security best practices:

- Context isolation enabled
- Node integration disabled
- Remote module disabled
- External links open in default browser
- Certificate error handling for localhost development

## Error Handling

If the `config.json` file is missing or invalid, the application will display a helpful error message and exit gracefully. Make sure your configuration file contains at minimum:

```json
{
  "url": "https://your-web-app.com"
}
```

## Requirements

- Node.js 16 or higher
- macOS (for building macOS applications)

## Use Cases

This desktop wrapper is perfect for:
- Internal company web applications
- Self-hosted services
- Web-based tools that benefit from native desktop integration
- Any web application you want to run as a standalone desktop app

## License

[MIT](LICENSE)