#!/bin/bash

# Get port from CLI argument, default to 8000
PORT=${1:-8000}

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# Get the parent directory (pixelate folder)
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Change to the project directory
cd "$PROJECT_DIR"

# Check if Python 3 is available
if command -v python3 &> /dev/null; then
    echo "Starting web server on http://localhost:${PORT}"
    echo "Press Ctrl+C to stop the server"
    python3 -m http.server "$PORT"
elif command -v python &> /dev/null; then
    echo "Starting web server on http://localhost:${PORT}"
    echo "Press Ctrl+C to stop the server"
    python -m SimpleHTTPServer "$PORT"
else
    echo "Error: Python is not installed. Please install Python to run the web server."
    exit 1
fi

