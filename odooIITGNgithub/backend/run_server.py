#!/usr/bin/env python3
"""
Alternative server startup with localhost
"""
import uvicorn

if __name__ == "__main__":
    print("🚀 Starting Expense Management Backend Server...")
    print("📍 Server will be available at: http://localhost:8000")
    print("📚 API Documentation: http://localhost:8000/docs")
    print("🔄 Press Ctrl+C to stop the server")
    print("-" * 50)
    
    uvicorn.run(
        "app.main:app",
        host="localhost",
        port=8000,
        reload=True,
        log_level="info"
    )
