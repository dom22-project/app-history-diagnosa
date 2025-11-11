import webbrowser
import threading
import time
from backend.app import app

def start_backend():
    print("🚀 Starting Backend Flask Server...")
    # Jalankan Flask server
    app.run(debug=True, host="0.0.0.0", port=5000, use_reloader=False)

def open_frontend():
    time.sleep(3)  # Tunggu server siap
    url = "http://127.0.0.1:5000/"
    print(f"🌐 Opening Frontend at {url}")
    webbrowser.open(url)

if __name__ == "__main__":
    # Jalankan backend di thread terpisah
    backend_thread = threading.Thread(target=start_backend)
    backend_thread.daemon = True
    backend_thread.start()

    # Jalankan frontend (buka browser)
    open_frontend()

    # Biarkan thread utama tetap hidup
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("👋 Shutting down...")
