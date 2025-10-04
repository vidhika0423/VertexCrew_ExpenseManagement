#!/usr/bin/env python3
"""
Install dependencies with compatible versions
"""
import subprocess
import sys
import os

def run_command(command):
    """Run a command and return success status"""
    try:
        result = subprocess.run(command, shell=True, check=True, capture_output=True, text=True)
        print(f"✅ {command}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {command}")
        print(f"Error: {e.stderr}")
        return False

def main():
    print("🔧 Installing Backend Dependencies...")
    print("=" * 50)
    
    # Upgrade pip first
    print("📦 Upgrading pip...")
    run_command(f"{sys.executable} -m pip install --upgrade pip")
    
    # Install specific versions to avoid conflicts
    dependencies = [
        "fastapi==0.104.1",
        "uvicorn==0.24.0", 
        "sqlalchemy==2.0.23",
        "passlib[bcrypt]==1.7.4",
        "python-jose[cryptography]==3.3.0",
        "python-multipart==0.0.6",
        "aiofiles==23.2.1",
        "pillow==10.1.0",
        "pytesseract==0.3.10",
        "bcrypt==4.0.1"
    ]
    
    print("\n📚 Installing packages...")
    for dep in dependencies:
        success = run_command(f"{sys.executable} -m pip install {dep}")
        if not success:
            print(f"⚠️  Failed to install {dep}, trying without version...")
            # Try without version
            package_name = dep.split("==")[0]
            run_command(f"{sys.executable} -m pip install {package_name}")
    
    print("\n🎉 Installation complete!")
    print("🚀 You can now start the server with: python start_server.py")

if __name__ == "__main__":
    main()
