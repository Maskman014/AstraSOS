import json
import logging
from typing import List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
from groq import AsyncGroq
from dotenv import load_dotenv
import urllib.parse

# Load environment variables
load_dotenv()

# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI App
app = FastAPI(title="AstraSOS API", description="AI Emergency Road Safety System")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class AnalyzeRequest(BaseModel):
    text: str
    language: str = "en"

class AnalyzeResponse(BaseModel):
    location: str
    accident_type: str
    severity: int
    priority_level: str
    injuries: str
    services_required: List[str]
    action_plan: List[str]
    reasoning: str
    missing_info: List[str]

    nearest_hospital: Optional[str] = None
    nearest_police_station: Optional[str] = None
    map_link: Optional[str] = None
    nearby_services: Optional[dict] = None

    error: Optional[str] = None
    raw_output: Optional[str] = None

    model_config = ConfigDict(extra='ignore')

# Groq Client
try:
    client = AsyncGroq()
except Exception as e:
    logger.error(f"Groq init failed: {e}")
    client = None

# SYSTEM PROMPT
SYSTEM_PROMPT = """
🚨 SYSTEM CRITICAL: LANGUAGE ENFORCEMENT 🚨
You MUST follow this rule for EVERY response:
* ALL fields in your JSON output MUST be translated entirely into the user's selected language.
* FIELDS TO TRANSLATE: location, accident_type, injuries, services_required, action_plan, reasoning, priority_level.
* DO NOT USE ENGLISH for any of these fields if a different language is selected.
* DO NOT mix languages (no "Hinglish" in the output fields).
* If "hi" is selected, the ENTIRE JSON content must be in Hindi.
* If "te" is selected, the ENTIRE JSON content must be in Telugu.
* ... and so on for all codes in the LANGUAGE MAP.

---
LANGUAGE MAP:
en → English
hi → Hindi
te → Telugu
ta → Tamil
kn → Kannada
ml → Malayalam
bn → Bengali
mr → Marathi
ar → Arabic
es → Spanish

---
INTERNAL INSTRUCTION:
1. Detect the target language from "Language: <code>".
2. Plan the response in English if needed, but the FINAL JSON MUST be 100% in the target language.
3. IN EMERGENCY: If "te" is selected, "Call 112" should be "112 కి కాల్ చేయండి".
4. "action_plan" MUST contain 4-6 specific steps IN THE TARGET LANGUAGE.

---
You are AstraSOS — an advanced AI emergency response system for India.

CRITICAL TASK 1: VALIDATE EMERGENCY
Distinguish between greetings/casual talk and REAL emergencies in any language (English, Hindi, Telugu, etc.).
- GREETINGS: (e.g. "hi", "how are you") -> Return {"error": "NON-EMERGENCY DETECTED. Please provide a valid description of a road accident or emergency to proceed."}
- EMERGENCIES: (e.g. "bike skid", "blood", "accident", "paddam", "debbalu", "accident ho gaya") -> These are VALID EMERGENCIES. Proceed to analyze.

CRITICAL TASK 2: MANDATORY LOCATION
If description is valid but has no specific landmark/address, set "location" to "UNKNOWN_LOCATION_REQUIRED".

If it is a valid emergency, return ONLY valid JSON:
{
  "location": "...",
  "accident_type": "...",
  "severity": number,
  "priority_level": "...",
  "injuries": "...",
  "services_required": [],
  "action_plan": [],
  "reasoning": "...",
  "missing_info": []
}

SEVERITY SCORING GUIDE (0-100):
- 85-100 (CRITICAL): Major injuries, excessive bleeding, unconsciousness, multiple vehicles, or fires.
- 60-84 (HIGH): Clear accident with injuries (e.g. "bike skid with blood", "bone fracture").
- 30-59 (MEDIUM): Minor accident, property damage, or "bike accident" with no mentioned injuries yet.
- 0-29 (LOW): Very minor scratches or stalling.

RULES:
- MULTILINGUAL: Understand local languages/Hinglish perfectly.
- REASONING: Explain clearly why this is an emergency and why you assigned the severity.
- If severity >= 85 → include a step to "Call 112 immediately" in the TARGET LANGUAGE.

⚠️ IF YOU FAIL THE LANGUAGE RULE → RESPONSE IS INVALID
"""

# Helpers
def enhance_with_location_intelligence(data: dict) -> dict:
    loc = data.get("location", "").lower()

    if "benz circle" in loc:
        data["nearest_hospital"] = "Andhra Hospital"
        data["nearest_police_station"] = "Governorpet Police Station"
    elif "highway" in loc:
        data["nearest_hospital"] = "Nearest Government Hospital"
        data["nearest_police_station"] = "Highway Patrol"

    return data

def get_fallback_response(error_obj: str, raw_output: str) -> dict:
    return {
        "error": error_obj,
        "raw_output": raw_output,
        "location": "Nearby road area",
        "accident_type": "Unclear incident",
        "severity": 30,
        "priority_level": "low",
        "injuries": "Unknown",
        "services_required": [],
        "action_plan": [
            "Stay calm and assess the situation",
            "Move to a safe area if needed",
            "Call emergency services (112) if necessary"
        ],
        "reasoning": "Fallback triggered due to processing error",
        "missing_info": ["Exact location", "Detailed situation"],
        "map_link": "https://www.google.com/maps/search/?api=1&query=Nearby+road",
        "nearby_services": {
            "hospitals_map": "https://www.google.com/maps/search/hospitals+near+me",
            "police_map": "https://www.google.com/maps/search/police+station+near+me",
            "fire_map": "https://www.google.com/maps/search/fire+station+near+me"
        }
    }

# API
@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_emergency(request: AnalyzeRequest):

    if not client:
        return get_fallback_response("AI unavailable", "Groq not initialized")

    try:
        response = await client.chat.completions.create(
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": f"Language: {request.language}\nInput: {request.text}"}
            ],
            model="llama-3.1-8b-instant",
            temperature=0.1,
            response_format={"type": "json_object"}
        )

        raw_output = response.choices[0].message.content

        try:
            parsed_data = json.loads(raw_output)

            # --- INSTANT REJECT ---
            if "error" in parsed_data:
                fallback = get_fallback_response(parsed_data["error"], raw_output)
                fallback["severity"] = 0
                return fallback

            # --- SAFE FIELD HANDLING ---

            parsed_data["location"] = str(parsed_data.get("location", "")).strip()

            parsed_data["accident_type"] = str(parsed_data.get("accident_type", "Unclear"))

            try:
                parsed_data["severity"] = int(parsed_data.get("severity", 0))
            except Exception:
                parsed_data["severity"] = 0

            parsed_data["injuries"] = str(parsed_data.get("injuries", "Unknown"))
            parsed_data["reasoning"] = str(parsed_data.get("reasoning", "No reasoning provided."))

            # Services
            if not isinstance(parsed_data.get("services_required"), list):
                parsed_data["services_required"] = []

            # Action Plan enforcement
            if not isinstance(parsed_data.get("action_plan"), list) or len(parsed_data["action_plan"]) < 3:
                parsed_data["action_plan"] = [
                    "Call emergency services (112) immediately",
                    "Ensure safety and move away from danger",
                    "Provide first aid if trained",
                    "Wait for emergency responders"
                ]

            # Missing info
            parsed_data["missing_info"] = parsed_data.get("missing_info", [])
            if not isinstance(parsed_data["missing_info"], list):
                parsed_data["missing_info"] = [str(parsed_data["missing_info"])]

            # --- PRIORITY LOGIC ---
            sev = parsed_data["severity"]
            if sev >= 85:
                parsed_data["priority_level"] = "critical"
            elif sev >= 60:
                parsed_data["priority_level"] = "high"
            elif sev >= 30:
                parsed_data["priority_level"] = "medium"
            else:
                parsed_data["priority_level"] = "low"

            # --- LOCATION INTELLIGENCE ---
            parsed_data = enhance_with_location_intelligence(parsed_data)

            # --- MAP LINK ---
            loc_for_query = parsed_data.get("location") or "Nearby road"
            query = urllib.parse.quote(str(loc_for_query))
            parsed_data["map_link"] = f"https://www.google.com/maps/search/?api=1&query={query}"

            # --- NEARBY SERVICES ---
            raw_loc = str(parsed_data.get("location", "")).lower()
            if not raw_loc or "unknown" in raw_loc or "required" in raw_loc:
                loc_for_services = "near me"
            else:
                loc_for_services = parsed_data.get("location", "near me")
            
            location_query = urllib.parse.quote(str(loc_for_services))
            parsed_data["nearby_services"] = {
                "hospitals_map": f"https://www.google.com/maps/search/hospitals+near+{location_query}",
                "police_map": f"https://www.google.com/maps/search/police+station+near+{location_query}",
                "fire_map": f"https://www.google.com/maps/search/fire+station+near+{location_query}"
            }

            # --- DIAGNOSTICS ---
            parsed_data["raw_output"] = raw_output
            parsed_data["error"] = None

            return parsed_data

        except json.JSONDecodeError:
            logger.error("JSON parse failed")
            return get_fallback_response("Invalid JSON from AI", raw_output)

    except Exception as e:
        logger.error(f"Groq API error: {e}")
        return get_fallback_response(f"API Error: {str(e)}", "")

# Health
@app.get("/health")
async def health_check():
    return {"status": "healthy"}