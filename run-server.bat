@echo off
echo Starting PageIndex RAG Server...
echo.
echo Open your browser to: http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

node node_modules\tsx\dist\cli.mjs src\server.ts
