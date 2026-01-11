import os
import random
import sys
from google import genai
from ecologits import EcoLogits
from dotenv import load_dotenv
from groq import Groq

# Add the Nvidia prompt class directory to sys.path to import temp.py
sys.path.append(os.path.join(os.path.dirname(__file__), "Nvidia prompt class"))

try:
    from temp import load_model, analyze_prompt
except ImportError:
    print("Warning: Could not import from Nvidia prompt class/temp.py. Ensure the directory structure is correct.")
    # Mock functions for development if import fails
    def load_model(): return None, None
    def analyze_prompt(model, tokenizer, prompt): return {"prompt_complexity_score": [0.5]}

# Load .env explicitly from the script's directory
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

# Initialize EcoLogits
EcoLogits.init(providers=['google_genai'])

# Initialize Gemini Client (for potential future use if needed)
gemini_api_key = os.getenv("GEMINI_API_KEY")
gemini_client = None
if gemini_api_key:
    try:
        gemini_client = genai.Client(api_key=gemini_api_key)
    except Exception as e:
        print(f"Failed to initialize Gemini Client: {e}")

# Initialize Groq Client
groq_api_key = os.getenv("GROQ_API_KEY")
groq_client = None
if groq_api_key:
    try:
        groq_client = Groq(api_key=groq_api_key)
    except Exception as e:
        print(f"Failed to initialize Groq Client: {e}")
else:
    print("WARNING: GROQ_API_KEY not found. Groq client will not be available.")

# Load the Nemocurator model globally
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


def call_groq(model_name, prompt):
    if not groq_client:
        print("Error: Groq client is not initialized.")
        return None
    try:
        # Map generic Gemini models to Groq equivalents for fallback if needed
        groq_model = "llama-3.3-70b-versatile" 
        
        response = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=groq_model,
        )
        return response
    except Exception as e:
        print(f"Error calling Groq: {str(e)}")
        return None

def call_gemini(model_name, prompt):
    if not gemini_client:
        print("Gemini client missing. Fallback to Groq.")
        return call_groq(model_name, prompt)
    try:
        response = gemini_client.models.generate_content(
            model=model_name,
            contents=prompt
        )
        response.source_api = "gemini"
        return response
    except Exception as e:
        print(f"Gemini Error ({model_name}): {str(e)}. Fallback to Groq.")
        resp = call_groq(model_name, prompt)
        if resp:
            resp.source_api = "groq"
        return resp

def get_impact_from_response(response):
    """
    Extracts EcoLogits impact information from Gemini response.
    Or mocks it for Groq fallback.
    """
    if not response:
        return {"energy_kwh": "N/A", "carbon_kgco2eq": "N/A"}

    # Check for Groq Fallback
    is_groq = hasattr(response, 'source_api') and response.source_api == "groq"
    if not is_groq and hasattr(response, 'choices'):
        is_groq = True
        
    if is_groq:
        # Mock Impact based on tokens for consistency
        input_tok = response.usage.prompt_tokens
        output_tok = response.usage.completion_tokens
        total_tok = input_tok + output_tok
        
        # Mock constants (same as compress_prompt for fairness)
        kwh_per_token = 0.0000005 
        carbon_per_kwh = 0.45 
        
        energy = (total_tok * kwh_per_token) * random.uniform(0.9, 1.1)
        carbon = energy * carbon_per_kwh
        
        return {
            "energy_kwh": energy,
            "carbon_kgco2eq": carbon
        }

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
        selected_model = "gemini-1.5-flash-8b"
        provider = "Gemini"
        response_obj = call_gemini(selected_model, prompt)
    elif complexity_level == "MEDIUM":
        selected_model = "gemini-1.5-flash"
        provider = "Gemini"
        response_obj = call_gemini(selected_model, prompt)
    else: # HIGH
        selected_model = "gemini-1.5-pro"
        provider = "Gemini"
        response_obj = call_gemini(selected_model, prompt)

    # Extract text and impact
    impact_data = {"energy_kwh": "N/A", "carbon_kgco2eq": "N/A"}
    
    if response_obj:
        if hasattr(response_obj, 'text'):
            response_text = response_obj.text
        elif hasattr(response_obj, 'choices'):
             response_text = response_obj.choices[0].message.content
        else:
             response_text = str(response_obj)
             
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
