# AI Empathy Simulator - Backend Startup Script (Root Level)
# This script starts the backend server from the project root

Write-Host "Starting AI Empathy Simulator Backend..." -ForegroundColor Cyan

# Change to backend directory
Set-Location -Path "backend"

# Check if .env file exists
if (Test-Path ".env") {
    Write-Host "Found .env file - loading configuration" -ForegroundColor Green
} else {
    Write-Host "No .env file found. Using environment variables or defaults." -ForegroundColor Yellow
    Write-Host "To use Gemini API, either:" -ForegroundColor Yellow
    Write-Host "  1. Create backend\.env file with: EMPATHY_GEMINI_API_KEY=your_key" -ForegroundColor Yellow
    Write-Host "  2. Or set environment variable: `$env:EMPATHY_GEMINI_API_KEY='your_key'" -ForegroundColor Yellow
}

# Activate virtual environment
if (Test-Path ".venv\Scripts\Activate.ps1") {
    Write-Host "Activating virtual environment..." -ForegroundColor Cyan
    .\.venv\Scripts\Activate.ps1
} else {
    Write-Host "Warning: Virtual environment not found. Creating one..." -ForegroundColor Yellow
    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    Write-Host "Installing dependencies..." -ForegroundColor Cyan
    pip install -r requirements.txt
}

# Start the backend
Write-Host "`nStarting backend server on http://127.0.0.1:8000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop`n" -ForegroundColor Gray
python main.py

