import os
import google.generativeai as genai
from groq import Groq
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

# Initialize API Clients
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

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

def call_groq(model_name, prompt):
    try:
        completion = groq_client.chat.completions.create(
            model=model_name,
            messages=[
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1024,
            top_p=1,
            stream=False,
            stop=None,
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"Error calling Groq ({model_name}): {str(e)}"

def call_gemini(model_name, prompt):
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"Error calling Gemini ({model_name}): {str(e)}"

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
    
    if complexity_level == "LOW":
        selected_model = "llama-3.1-8b-instant"
        provider = "Groq"
        response = call_groq(selected_model, prompt)
    elif complexity_level == "MEDIUM":
        selected_model = "llama-3.3-70b-versatile"
        provider = "Groq"
        response = call_groq(selected_model, prompt)
    else: # HIGH
        selected_model = "gemini-2.0-flash-exp" # Using flash as requested, verify model name
        provider = "Gemini"
        response = call_gemini(selected_model, prompt)

    metadata = {
        "complexity_score": complexity_score,
        "complexity_level": complexity_level,
        "selected_model": selected_model,
        "provider": provider,
        "analysis_details": {k: v[0] if isinstance(v, list) else v for k, v in analysis_result.items()} if 'analysis_result' in locals() else {}
    }

    return response, metadata
