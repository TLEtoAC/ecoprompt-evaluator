from llmlingua import PromptCompressor
import sys
import os
from google import genai
from ecologits import EcoLogits
from dotenv import load_dotenv
import re

# Load environment variables
load_dotenv()

# Initialize EcoLogits
EcoLogits.init(providers=['google_genai'])

def compress_text(prompt, verbose=True):
    """
    Compresses the given prompt using llm-lingua-2.
    """
    compressor = PromptCompressor(
        model_name="microsoft/llmlingua-2-bert-base-multilingual-cased-meetingbank",
        use_llmlingua2=True,
        device_map="cpu" 
    )
    
    try:
        token_count = len(compressor.tokenizer.encode(prompt))
    except:
        token_count = len(prompt) // 4
    
    slope = 9.5 / 8000
    ratio = 2.5 + (token_count - 2000) * slope
    
    if ratio < 2.0:
        ratio = 2.0
    
    rate = 1 / ratio
    
    if verbose:
        print(f"Token Count: {token_count}")
        print(f"Target Ratio: {ratio:.2f}x")
        print(f"Calculated Rate: {rate:.4f}")

    compressed_result = compressor.compress_prompt(prompt, rate=rate, force_tokens=['\n', '?'])
    
    if isinstance(compressed_result, dict):
        compressed_prompt_text = compressed_result['compressed_prompt']
    else:
        compressed_prompt_text = compressed_result

    # Return a proper dict so the rest of your code works
    return {
        "compressed_prompt": compressed_prompt_text,
        "rate": rate,
        "origin_tokens": token_count,
        "compressed_tokens": len(compressor.tokenizer.encode(compressed_prompt_text)),
    }

def get_impact(response):
    """Extracts EcoLogits impact information from Gemini response"""
    def extract_value(val):
        # Check if it's a RangeValue (has min and max)
        if hasattr(val, 'min') and hasattr(val, 'max'):
            return (val.min + val.max) / 2
        return val

    energy = response.impacts.energy.value if hasattr(response, 'impacts') else 'N/A'
    carbon = response.impacts.gwp.value if hasattr(response, 'impacts') else 'N/A'

    return {
        "energy_kwh": extract_value(energy),
        "carbon_kgco2eq": extract_value(carbon),
        "input_tokens": getattr(response.usage_metadata, 'prompt_token_count', 'N/A') if hasattr(response, 'usage_metadata') else 'N/A',
        "output_tokens": getattr(response.usage_metadata, 'candidates_token_count', 'N/A') if hasattr(response, 'usage_metadata') else 'N/A',
    }

import time

def generate_gemini_response(prompt):
    """
    Generates a response from Gemini using the given prompt.
    Returns the response object (containing text and impact).
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("Error: GEMINI_API_KEY not found in environment variables.")
        return None

    client = genai.Client(api_key=api_key)
    
    max_retries = 3
    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model='gemini-2.5-flash', 
                contents=prompt
            )
            return response
        except Exception as e:
            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                wait_time = (attempt + 1) * 10
                print(f"Rate limit hit. Retrying in {wait_time}s...")
                time.sleep(wait_time)
            else:
                print(f"Error generating Gemini response: {e}")
                return None
    
    print("Max retries reached.")
    return None

# System prompt for evaluation
SYSTEM_PROMPT = """
[System]
Please act as an impartial judge and evaluate the quality of the response provided by an AI assistant to the user question displayed below. Your evaluation should consider factors such as the helpfulness, relevance, accuracy, depth, creativity, and level of detail of the response. Begin your evaluation by providing a short explanation. Be as objective as possible. After providing your explanation, please rate the response on a scale of 1 to 10 by strictly following this format: "[[rating]]", for example: "[[5]]".

[Question]
{question}

[The Start of Assistant's Answer]
{answer}
[The End of Assistant's Answer]
"""

from groq import Groq

def get_groq_rating(question, answer):
    """
    Rates the response using Groq (Llama 3 70b) and the system prompt.
    Returns the rating (int) and the explanation (str).
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        return 0, "Groq API Key missing"

    client = Groq(api_key=api_key)
    
    max_retries = 3
    for attempt in range(max_retries):
        try:
            full_prompt = SYSTEM_PROMPT.format(question=question, answer=answer)
            chat_completion = client.chat.completions.create(
                messages=[
                    {
                        "role": "user",
                        "content": full_prompt,
                    }
                ],
                model="llama-3.3-70b-versatile",
            )
            text = chat_completion.choices[0].message.content
            
            match = re.search(r"\[\[(\d+)\]\]", text)
            if match:
                rating = int(match.group(1))
            else:
                rating = 0
                
            return rating, text
        except Exception as e:
            if "429" in str(e):
                wait_time = (attempt + 1) * 2
                print(f"Groq Rate limit hit. Retrying in {wait_time}s...")
                time.sleep(wait_time)
            else:
                print(f"Error getting rating from Groq: {e}")
                return 0, str(e)
    
    return 0, "Max retries reached"

if __name__ == "__main__":
    if len(sys.argv) > 1:
        prompt = " ".join(sys.argv[1:])
    else:
        print("Please provide a prompt as an argument.")
        sys.exit(1)
    
    try:
        # 1. Compress the prompt
        result = compress_text(prompt)
        compressed_text = result['compressed_prompt']
        
        print(f"Original Prompt Length: {len(prompt)}")
        print(f"Compressed Prompt Length: {len(compressed_text)}")
        print(f"Rate: {result['rate']}")
        print(f"Origin Tokens: {result['origin_tokens']}")
        print(f"Compressed Tokens: {result['compressed_tokens']}")
        print("-" * 30)

        # 2. Generate Response for ORIGINAL Prompt
        print("\nGenerating response for ORIGINAL prompt...")
        response_obj_original = generate_gemini_response(prompt)
        if response_obj_original:
            response_original = response_obj_original.text
            impact_original = get_impact(response_obj_original)
            print("Original Response generated.")
            print(f"Energy: {impact_original['energy_kwh']} kWh")
            print(f"Carbon: {impact_original['carbon_kgco2eq']} kgCO2eq")
            print(f"\n[Original Response]:\n{response_original}\n")
        else:
            print("Failed to generate original response.")
            sys.exit(1)

        # 3. Generate Response for COMPRESSED Prompt
        print("\nGenerating response for COMPRESSED prompt...")
        response_obj_compressed = generate_gemini_response(compressed_text)
        if response_obj_compressed:
            response_compressed = response_obj_compressed.text
            impact_compressed = get_impact(response_obj_compressed)
            print("Compressed Response generated.")
            print(f"Energy: {impact_compressed['energy_kwh']} kWh")
            print(f"Carbon: {impact_compressed['carbon_kgco2eq']} kgCO2eq")
            print(f"\n[Compressed Response]:\n{response_compressed}\n")
        else:
            print("Failed to generate compressed response.")
            sys.exit(1)
        
        if response_original and response_compressed:
            print("-" * 30)
            print("\n--- EVALUATION (Judge: Groq Llama3-70b) ---")
            
            # Rate Original
            print("\nRating Original Response...")
            rating_original, explanation_original = get_groq_rating(prompt, response_original)
            print(f"Original Rating: {rating_original}/10")

            # Rate Compressed
            print("\nRating Compressed Response...")
            rating_compressed, explanation_compressed = get_groq_rating(prompt, response_compressed)
            print(f"Compressed Rating: {rating_compressed}/10")
            
            print("-" * 30)
            print("\n--- RESULTS ---")
            print(f"Original Score: {rating_original}")
            print(f"Compressed Score: {rating_compressed}")
            
            if rating_compressed >= rating_original:
                print("Result: Compressed prompt performed EQUAL or BETTER.")
            else:
                print("Result: Original prompt performed BETTER.")
            
            print("\n--- CARBON FOOTPRINT COMPARISON ---")
            print(f"Original:   {impact_original['carbon_kgco2eq']} kgCO2eq")
            print(f"Compressed: {impact_compressed['carbon_kgco2eq']} kgCO2eq")
            
            try:
                orig_carbon = float(impact_original['carbon_kgco2eq'])
                comp_carbon = float(impact_compressed['carbon_kgco2eq'])
                savings = orig_carbon - comp_carbon
                print(f"Savings:    {savings:.6f} kgCO2eq")
            except:
                pass

            print("\n(Note: Evaluation performed using absolute grading 1-10 with Groq Llama3 as judge)")
            
    except Exception:
        import traceback
        traceback.print_exc()
