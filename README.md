# AstraSOS — AI Emergency Road Safety System

AstraSOS is a production-grade full-stack AI emergency response system designed to transform messy, multilingual accident descriptions into structured, actionable emergency intelligence and location data.

### 🌟 Key Features
- **Interactive Tutorial (Screen 0)**: A multilingual welcome interface that guides first-time users on how to report emergencies effectively.
- **Enhanced Multilingual Intelligence**: Full UI and AI response translation for 10+ languages (English, Hindi, Telugu, Tamil, Kannada, Malayalam, Bengali, Marathi, Arabic, Spanish, and Hinglish).
- **3-Screen Automated Workflow**: Seamless transition from Tutorial → Smart Input → Real-time Emergency Dashboard.
- **Mandatory Location Interceptor**: A dedicated modal that ensures precise location tracking even when not explicitly mentioned in the initial report.
- **Color-Coded Severity Logic**: Dynamic UI updates with severity scores (0-100), triggering critical alerts for high-priority incidents.
- **Simulated Dispatch System**: Live tracking of emergency service coordination (Ambulance, Police, Hospital) with automated status logs.
- **Continuous Voice Input**: Real-time voice-to-text reporting using the Web Speech API for hands-free emergency alerts.

---

## 🛠️ System Architecture
- **Backend**: FastAPI (Python) serving an analytical LLM engine (Groq llama-3.1-8b-instant).
- **Frontend**: Vanilla HTML5, CSS3 (Modern Glassmorphism), and JavaScript.
- **Workflow**: 
    1. **Tutorial**: Interactive onboarding with language selection.
    2. **Input**: Multilingual text/voice submission with cinematic loading.
    3. **Dashboard**: Real-time analysis, action plans, and dispatch simulation.
- **Speech**: Web Speech API for continuous multilingual voice-to-text input.

---

## 🌍 Supported Languages
AstraSOS provides a fully synchronized multilingual experience in:
- English (Global)
- Hindi (हिन्दी)
- Telugu (తెలుగు)
- Tamil (தமிழ்)
- Kannada (ಕನ್ನಡ)
- Malayalam (മലയാളം)
- Bengali (বাংলা)
- Marathi (मराठी)
- Arabic (العربية)
- Spanish (Español)
- *Hinglish (Mixed Hindi/English supported by AI)*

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
2. Ensure you have internet access for external fonts and the Groq API.
3. The tutorial will automatically appear on the first visit (stored in local storage).

---

## 🚦 How to Test
1. **Tutorial**: On launch, select your preferred language (e.g., Telugu) and see the UI update instantly.
2. **Input Screen**: Click `Start Now` to head to the input screen. Try typing: *"bike skid iye paddam baga debbalu tagilai okadiki blood vastundhi"*
3. **Location Modal**: If you didn't specify a location, provide a landmark (e.g., *"Near Gachibowli flyover"*) when prompted.
4. **Dashboard**: Watch the AI generate a **translated action plan** and reasoning in your selected language.
5. **Dispatch**: Click the **Dispatch** button to see the live simulation of emergency services being coordinated.
6. **Voice**: Toggle the 🎤 button for hands-free reporting.
