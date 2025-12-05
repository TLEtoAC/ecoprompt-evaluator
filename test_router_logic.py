import sys
import os
from dotenv import load_dotenv

# Add current directory to path
sys.path.append(os.getcwd())

load_dotenv()

try:
    from llm_router import get_complexity_level, route_and_generate
    print("Successfully imported llm_router.")
except ImportError as e:
    print(f"Failed to import llm_router: {e}")
    sys.exit(1)

def test_complexity_logic():
    print("\nTesting Complexity Logic:")
    print(f"0.1 -> {get_complexity_level(0.1)} (Expected: LOW)")
    print(f"0.5 -> {get_complexity_level(0.5)} (Expected: MEDIUM)")
    print(f"0.8 -> {get_complexity_level(0.8)} (Expected: HIGH)")

def test_routing():
    print("\nTesting Routing (Mocked):")
    # We can't easily mock the internal calls without a mocking library or refactoring,
    # but we can run a real call if keys are present, or just check the function existence.
    
    if os.getenv("GROQ_API_KEY") and os.getenv("GEMINI_API_KEY"):
        print("API Keys found. Attempting a real routing call...")
        try:
            prompt = "What is 2+2?"
            response, metadata = route_and_generate(prompt)
            print("Response received.")
            print(f"Metadata Keys: {metadata.keys()}")
            print(f"Analysis Details: {metadata.get('analysis_details')}")
            print(f"Response: {response[:50]}...")
        except Exception as e:
            print(f"Routing call failed: {e}")
    else:
        print("Skipping real routing call (missing API keys).")

if __name__ == "__main__":
    test_complexity_logic()
    test_routing()
