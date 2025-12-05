import os
import google.generativeai as genai
from ecologits import EcoLogits
from tabulate import tabulate  # Optional: for a pretty table (pip install tabulate)

# 1. Initialize EcoLogits BEFORE anything else
# This hooks into the library to start tracking
EcoLogits.init()

# 2. Configure your API Key
# Replace with your actual key or set it as an env variable
os.environ["GOOGLE_API_KEY"] = "AIzaSyDdQJHdp1AhP4c5NVhyIVUjrvk31StLj6o"
genai.configure(api_key=os.environ["GOOGLE_API_KEY"])

# 3. Define the Test Parameters
PROMPT = "Explain the theory of relativity in 3 sentences."
MODELS_TO_TEST = ["gemini-2.5-flash", "gemini-2.5-pro"] 
# ^ Swap to "gemini-2.5-flash", "gemini-2.5-pro" if you have access

results = []

print(f"🚀 Starting comparison test...\nPrompt: '{PROMPT}'\n")

# 4. The Loop
for model_name in MODELS_TO_TEST:
    try:
        print(f"Testing {model_name}...", end=" ", flush=True)
        
        # A. The actual API call (EcoLogits measures this silently)
        model = genai.GenerativeModel(model_name)
        response = model.generate_content(PROMPT)
        
        # B. Extract the impact data
        # Note: If EcoLogits doesn't have data for a brand new model (like 2.5),
        # it may return None. We handle that safely here.
        if hasattr(response, 'impacts'):
            energy = response.impacts.energy.value
            gwp = response.impacts.gwp.value # Global Warming Potential (Carbon)
            
            # Handle ranges (min/max) if returned
            if hasattr(gwp, 'min'): 
                gwp_val = (gwp.min + gwp.max) / 2
                energy_val = (energy.min + energy.max) / 2
            else:
                gwp_val = gwp
                energy_val = energy

            results.append([
                model_name, 
                f"{energy_val:.6f} kWh", 
                f"{gwp_val:.6f} gCO2eq",
                response.usage_metadata.total_token_count
            ])
            print("Done! ✅")
        else:
            print("No impact data returned (Model unknown to EcoLogits?) ⚠️")

    except Exception as e:
        print(f"\n❌ Error with {model_name}: {e}")

# 5. Print the Comparison Table
print("\n" + "="*50)
print("🌍 ENVIRONMENTAL IMPACT COMPARISON")
print("="*50)

headers = ["Model", "Energy Used", "Carbon Emitted", "Total Tokens"]
print(tabulate(results, headers=headers, tablefmt="grid"))