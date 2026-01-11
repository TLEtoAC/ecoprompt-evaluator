from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import sys
from dotenv import load_dotenv

# Import your existing logic
# Ensure compress_prompt.py is in the same directory or PYTHONPATH
try:
    from compress_prompt import compress_text, generate_gemini_response, get_groq_rating, get_impact, log_details
except ImportError:
    print("Error: Could not import from compress_prompt.py. Make sure it is in the same directory.")
    sys.exit(1)

# Import the new LLM Router
try:
    from llm_router import route_and_generate
except ImportError:
    print("Error: Could not import from llm_router.py.")
    sys.exit(1)

load_dotenv()

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PromptRequest(BaseModel):
    prompt: str

@app.post("/evaluate")
async def evaluate_prompt(request: PromptRequest):
    prompt = request.prompt
    if not prompt:
        raise HTTPException(status_code=400, detail="Prompt is required")

    try:
        # 1. Compress
        print(f"Compressing prompt: {prompt[:50]}...")
        compression_result = compress_text(prompt, verbose=False)
        compressed_text = compression_result['compressed_prompt']

        # 2. Generate Original Response (Gemini with Groq Fallback)
        print("Generating original response...")
        response_obj_original = generate_gemini_response(prompt)
        if not response_obj_original:
            raise HTTPException(status_code=500, detail="Failed to generate original response")
        
        # Handle text extraction for both Gemini and Groq objects
        if hasattr(response_obj_original, 'text'):
            response_original = response_obj_original.text
        elif hasattr(response_obj_original, 'choices'):
            response_original = response_obj_original.choices[0].message.content
        else:
            response_original = str(response_obj_original)

        impact_original = get_impact(response_obj_original)
        print(f"DEBUG: impact_original = {impact_original}")

        # 3. Generate Compressed Response (Auto-Routed)
        print("Generating compressed response (Auto-Routed)...")
        # Route the COMPRESSED prompt
        response_compressed, router_metadata = route_and_generate(compressed_text)
        
        # Extract impact from router metadata
        impact_compressed = router_metadata.get('impact', {
            "energy_kwh": "N/A",
            "carbon_kgco2eq": "N/A"
        })
        
        # Add token counts if not present (EcoLogits might not provide them directly in the simplified dict)
        # But we can estimate or check if they are in the full response object inside router if we passed it back
        # For now, let's keep the estimate for tokens or rely on what we have.
        # Actually, let's just add the token counts to the impact dict for display consistency
        impact_compressed["input_tokens"] = len(compressed_text) // 4 # Rough estimate
        impact_compressed["output_tokens"] = len(response_compressed) // 4 # Rough estimate
        impact_compressed["provider"] = router_metadata['provider']
        impact_compressed["model"] = router_metadata['selected_model']
        
        print(f"DEBUG: impact_compressed = {impact_compressed}")

        # 4. Judge
        print("Judging responses...")
        rating_original, explanation_original = get_groq_rating(prompt, response_original)
        rating_compressed, explanation_compressed = get_groq_rating(prompt, response_compressed)

        winner = "equal"
        if rating_original > rating_compressed:
            winner = "original"
        elif rating_compressed > rating_original:
            winner = "compressed"

        # Calculate savings for logging
        savings = 0.0
        try:
            orig_c = float(impact_original.get('carbon_kgco2eq', 0))
            comp_c = float(impact_compressed.get('carbon_kgco2eq', 0))
            savings = orig_c - comp_c
        except:
            pass
        
        # Prepare logging details
        nemo_output = router_metadata.get('complexity_score', 'N/A')
        decided_llm = router_metadata.get('selected_model', 'N/A')
        
        # Determine verdict
        if compression_result['rate'] >= 1.0:
            compression_verdict = "Skipped (Ratio <= 1)"
        else:
            compression_verdict = "Compressed"

        response_data = {
            "display": {
                "original_prompt": prompt,
                "compressed_prompt": compressed_text,
                "original_response": response_original,
                "compressed_response": response_compressed,
                "carbon_original": impact_original,
                "carbon_compressed": impact_compressed,
                "router_metadata": router_metadata
            },
            "judge": {
                "explanation": f"Original: {explanation_original}\n\nCompressed: {explanation_compressed}",
                "score_original": rating_original,
                "score_compressed": rating_compressed,
                "winner": winner
            },
            "logging_info": {
                "origin_tokens": compression_result['origin_tokens'],
                "compressed_tokens": compression_result['compressed_tokens'],
                "rate": compression_result['rate'],
                "impact_original": impact_original,
                "impact_compressed": impact_compressed,
                "rating_original": rating_original,
                "rating_compressed": rating_compressed,
                "savings": savings,
                "nemo_output": nemo_output,
                "decided_llm": decided_llm,
                "compression_verdict": compression_verdict
            },
            "debug": {
                "notes": f"Compression Rate: {compression_result['rate']:.2f}, Origin Tokens: {compression_result['origin_tokens']}, Compressed Tokens: {compression_result['compressed_tokens']}"
            }
        }

        # Log details
        try:
            log_details(
                compression_result['origin_tokens'],
                compression_result['compressed_tokens'],
                compression_result['rate'],
                impact_original,
                impact_compressed,
                rating_original,
                rating_compressed,
                savings,
                nemo_output=nemo_output,
                decided_llm=decided_llm,
                compression_verdict=compression_verdict
            )
        except Exception as log_err:
            print(f"Logging failed: {log_err}")

        return response_data

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
