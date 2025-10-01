# Postbird Tauri

A modern PostgreSQL client built with Tauri and Preact, migrated from the original Electron-based Postbird.

## Features

- 🚀 **Fast**: Built with Rust backend and Preact frontend
- 🔒 **Secure**: Native security with Tauri's sandboxing
- 💾 **Lightweight**: Smaller bundle size compared to Electron
- 🎨 **Modern UI**: Clean, responsive interface with dark/light theme support
- 📊 **Database Management**: Connect to PostgreSQL databases, execute queries, browse tables
- 💾 **Connection Management**: Save and manage multiple database connections
- 🔍 **Query Results**: View query results in a formatted table

## Prerequisites

- Node.js (v16 or later)
- Rust (latest stable)
- PostgreSQL client libraries

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd postbird-tauri
```

2. Install dependencies:
```bash
npm install
```

3. Install Tauri CLI (if not already installed):
```bash
npm install -g @tauri-apps/cli
```

## Development

Run the development server:
```bash
npm run tauri dev
```

This will start both the frontend development server and the Tauri application.

## Building

Build the application for production:
```bash
npm run tauri build
```

The built application will be available in `src-tauri/target/release/bundle/`.

## Usage

1. **Connect to Database**: Use the connection form to enter your PostgreSQL connection details
2. **Save Connections**: Check "Save this connection" to store connection details for future use
3. **Execute Queries**: Write SQL queries in the editor and execute them with Ctrl+Enter
4. **Browse Database**: Use the sidebar to explore databases and tables
5. **Multiple Connections**: Open multiple database connections in separate tabs

## Architecture

### Frontend (Preact)
- **Components**: Modular React-like components for UI
- **State Management**: Built-in Preact hooks for state management
- **Styling**: SCSS with CSS custom properties for theming

### Backend (Rust)
- **Tauri Commands**: Rust functions exposed to the frontend
- **PostgreSQL**: Direct database connections using `tokio-postgres`
- **Security**: Sandboxed environment with controlled permissions

## Migration from Electron

This project is a complete rewrite of the original Postbird Electron application:

### Key Changes
- **Framework**: Electron → Tauri
- **Frontend**: jQuery/DOM manipulation → Preact
- **Backend**: Node.js → Rust
- **Bundle Size**: Significantly reduced
- **Performance**: Improved startup time and memory usage
- **Security**: Enhanced with Tauri's security model

### Preserved Features
- PostgreSQL connection management
- SQL query execution
- Database browsing
- Connection persistence
- Multi-tab interface

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- Original Postbird project by Pavel Evstigneev
- Tauri team for the excellent framework
- Preact team for the lightweight React alternative