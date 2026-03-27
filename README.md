# AstraSOS — AI Emergency Road Safety System

AstraSOS is a production-grade full-stack AI emergency response system designed to transform messy, multilingual accident descriptions into structured, actionable emergency intelligence and location data.

### 🌟 Key Features
- **Multilingual AI Intelligence**: Processes English, Hindi, Telugu, and Hinglish inputs.
- **2-Screen Automated Dashboard**: Instant transition from input to a professional emergency response interface.
- **Mandatory Location Interceptor**: Automatically prompts for a landmark or street if the AI cannot detect an address.
- **Color-Coded Severity Logic**: Dynamic UI changes from Green (Low) to Red (Critical) with a custom severity scoring guide.
- **Integrated Actions**: One-click Emergency Calling (112) and simulated Dispatch Service Logs.

---

## 🛠️ System Architecture
- **Backend**: FastAPI (Python) serving an analytical LLM engine (Groq llama-3.1-8b-instant).
- **Frontend**: Vanilla HTML5, CSS3 (Modern Glassmorphism), and JavaScript.
- **Speech**: Web Speech API for continuous multilingual voice-to-text input.

---

## 🚀 Setup & Installation

### 1. Backend Setup (FastAPI)
1. **Navigate to backend**:
   ```bash
   cd backend
   ```
2. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
3. **Configure Environment**:
   - Create a `.env` file in the `backend/` folder.
   - Add your Groq API key: `GROQ_API_KEY=your_actual_key_here`
4. **Run Server**:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

### 2. Frontend Setup (Dashboard)
1. Launch the dashboard by opening `frontend/index.html` in any modern web browser.
2. Alternatively, serve it from the project root using Python:
   ```bash
   python -m http.server 3000
   ```
   *Navigate to http://localhost:3000/frontend*

---

## 🚦 How to Test
1. Ensure the backend is running.
2. Type a description like: *"bike skid iye paddam baga debbalu tagilai okadiki blood vastundhi"*
3. If no location is provided, type the landmark when prompted by the **Location Modal**.
4. View the structured Action Plan and Severity Score on the real-time dashboard.
5. Use the **Mic Button** to toggle continuous voice input (🛑 to Stop).
