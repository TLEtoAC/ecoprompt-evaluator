import os
from google import genai
from ecologits import EcoLogits
from dotenv import load_dotenv
import sys

# Add the Nvidia prompt class directory to sys.path to import temp.py
sys.path.append(os.path.join(os.path.dirname(__file__), "Nvidia prompt class"))

try:
    from temp import load_model, analyze_prompt
except ImportError:
    print("Warning: Could not import from Nvidia prompt class/temp.py. Ensure the directory structure is correct.")
    # Mock functions for development if import fails
    def load_model(): return None, None
    def analyze_prompt(model, tokenizer, prompt): return {"prompt_complexity_score": [0.5]}

load_dotenv()

# Initialize EcoLogits
EcoLogits.init(providers=['google_genai'])

# Initialize API Clients
# genai.configure(api_key=os.getenv("GEMINI_API_KEY")) # Old SDK
gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY")) # New SDK

# Load the Nemocurator model globally to avoid reloading on every request
print("Loading Nemocurator model...")
nemo_model, nemo_tokenizer = load_model()
print("Nemocurator model loaded.")

def get_complexity_level(score):
    """
    Determines complexity level based on score.
    Low: < 0.3
    Medium: 0.3 <= score < 0.7
    High: >= 0.7
    """
    if score < 0.3:
        return "LOW"
    elif score < 0.7:
        return "MEDIUM"
    else:
        return "HIGH"

def call_gemini(model_name, prompt):
    try:
        response = gemini_client.models.generate_content(
            model=model_name,
            contents=prompt
        )
        return response
    except Exception as e:
        print(f"Error calling Gemini ({model_name}): {str(e)}")
        return None

def get_impact_from_response(response):
    """Extracts EcoLogits impact information from Gemini response"""
    if not response:
        return {"energy_kwh": "N/A", "carbon_kgco2eq": "N/A"}

    def extract_value(val):
        if hasattr(val, 'min') and hasattr(val, 'max'):
            return (val.min + val.max) / 2
        return val

    energy = response.impacts.energy.value if hasattr(response, 'impacts') else 'N/A'
    carbon = response.impacts.gwp.value if hasattr(response, 'impacts') else 'N/A'

    return {
        "energy_kwh": extract_value(energy),
        "carbon_kgco2eq": extract_value(carbon)
    }

def route_and_generate(prompt):
    """
    Analyzes the prompt complexity and routes to the appropriate LLM.
    Returns: (response_text, metadata)
    """
    # 1. Analyze Complexity
    try:
        analysis_result = analyze_prompt(nemo_model, nemo_tokenizer, prompt)
        # Extract the scalar score from the list
        complexity_score = analysis_result["prompt_complexity_score"][0]
    except Exception as e:
        print(f"Error analyzing prompt: {e}")
        complexity_score = 0.5 # Default to Medium on error

    complexity_level = get_complexity_level(complexity_score)
    
    # 2. Select Model
    selected_model = ""
    provider = ""
    response_obj = None
    response_text = ""
    
    if complexity_level == "LOW":
        selected_model = "gemini-2.5-flash-lite"
        provider = "Gemini"
        response_obj = call_gemini(selected_model, prompt)
    elif complexity_level == "MEDIUM":
        selected_model = "gemini-2.5-flash"
        provider = "Gemini"
        response_obj = call_gemini(selected_model, prompt)
    else: # HIGH
        selected_model = "gemini-2.5-pro"
        provider = "Gemini"
        response_obj = call_gemini(selected_model, prompt)

    # Extract text and impact
    impact_data = {"energy_kwh": "N/A", "carbon_kgco2eq": "N/A"}
    
    if response_obj:
        response_text = response_obj.text
        impact_data = get_impact_from_response(response_obj)
    else:
        response_text = "Error generating response."

    metadata = {
        "complexity_score": complexity_score,
        "complexity_level": complexity_level,
        "selected_model": selected_model,
        "provider": provider,
        "analysis_details": {k: v[0] if isinstance(v, list) else v for k, v in analysis_result.items()} if 'analysis_result' in locals() else {},
        "impact": impact_data
    }

    return response_text, metadata
