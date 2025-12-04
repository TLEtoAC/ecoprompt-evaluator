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
    from compress_prompt import compress_text, generate_gemini_response, get_groq_rating, get_impact
except ImportError:
    print("Error: Could not import from compress_prompt.py. Make sure it is in the same directory.")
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

        # 2. Generate Original Response
        print("Generating original response...")
        response_obj_original = generate_gemini_response(prompt)
        if not response_obj_original:
            raise HTTPException(status_code=500, detail="Failed to generate original response")
        
        response_original = response_obj_original.text
        impact_original = get_impact(response_obj_original)
        print(f"DEBUG: impact_original = {impact_original}")

        # 3. Generate Compressed Response
        print("Generating compressed response...")
        response_obj_compressed = generate_gemini_response(compressed_text)
        if not response_obj_compressed:
             raise HTTPException(status_code=500, detail="Failed to generate compressed response")

        response_compressed = response_obj_compressed.text
        impact_compressed = get_impact(response_obj_compressed)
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

        # Construct Response
        return {
            "display": {
                "original_prompt": prompt,
                "compressed_prompt": compressed_text,
                "original_response": response_original,
                "compressed_response": response_compressed,
                "carbon_original": impact_original,
                "carbon_compressed": impact_compressed
            },
            "judge": {
                "explanation": f"Original: {explanation_original}\n\nCompressed: {explanation_compressed}",
                "score_original": rating_original,
                "score_compressed": rating_compressed,
                "winner": winner
            },
            "debug": {
                "notes": f"Compression Rate: {compression_result['rate']:.2f}, Origin Tokens: {compression_result['origin_tokens']}, Compressed Tokens: {compression_result['compressed_tokens']}"
            }
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
