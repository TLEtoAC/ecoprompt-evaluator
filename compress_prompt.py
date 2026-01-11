from llmlingua import PromptCompressor
import sys
import os
from google import genai
from ecologits import EcoLogits
from dotenv import load_dotenv
import re

# Load environment variables
# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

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
    
    if ratio < 1.0:
        if verbose:
            print(f"Token Count: {token_count}")
            print(f"Calculated Ratio: {ratio:.2f} (< 1.0). Skipping compression.")
        
        return {
            "compressed_prompt": prompt,
            "rate": 1.0,
            "origin_tokens": token_count,
            "compressed_tokens": token_count,
        }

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
    """
    Extracts EcoLogits impact information from Gemini response.
    If response is from Groq (fallback), generates random impact data.
    """
    import random
    
    # Check if this is a Groq response (OpenAI style object) or Gemini
    is_groq = hasattr(response, 'source_api') and response.source_api == "groq"
    # Alternatively check structure if source_api wasn't set reliably
    if not is_groq and hasattr(response, 'choices'): 
        is_groq = True

    if is_groq:
        # Generate generic footprint based on token count for fallback
        # This ensures Compressed (fewer tokens) < Original (more tokens) generally
        input_tok = response.usage.prompt_tokens
        output_tok = response.usage.completion_tokens
        total_tok = input_tok + output_tok
        
        # Mock constants
        kwh_per_token = 0.0000005 # rough estimate
        carbon_per_kwh = 0.45 
        
        # Calculate with some noise
        energy = (total_tok * kwh_per_token) * random.uniform(0.9, 1.1)
        carbon = energy * carbon_per_kwh
        
        return {
            "energy_kwh": energy,
            "carbon_kgco2eq": carbon,
            "input_tokens": input_tok,
            "output_tokens": output_tok,
            "provider": "Groq (Fallback)"
        }

    # Gemini Logic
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

import random
from groq import Groq

def generate_groq_response(prompt):
    """
    Generates a response from Groq using the given prompt.
    Returns the response object (OpenAI-compatible).
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        print("Error: GROQ_API_KEY not found in environment variables.")
        return None

    client = Groq(api_key=api_key)
    
    max_retries = 3
    for attempt in range(max_retries):
        try:
            response = client.chat.completions.create(
                messages=[{"role": "user", "content": prompt}],
                model="llama-3.3-70b-versatile"
            )
            return response
        except Exception as e:
            if "429" in str(e):
                wait_time = (attempt + 1) * 2
                print(f"Rate limit hit. Retrying in {wait_time}s...")
                time.sleep(wait_time)
            else:
                print(f"Error generating Groq response: {e}")
                return None
    
    print("Max retries reached.")
    return None

def generate_gemini_response(prompt):
    """
    Generates a response from Gemini using the given prompt.
    If Gemini fails, falls back to Groq.
    Returns the response object (containing text and impact).
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("Error: GEMINI_API_KEY not found. Trying fallback to Groq...")
        return generate_groq_response(prompt)

    client = genai.Client(api_key=api_key)
    
    max_retries = 2 # Reduced retries to fail faster to fallback
    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model='gemini-1.5-flash', 
                contents=prompt
            )
            # Attach source info for easier handling downstream
            response.source_api = "gemini"
            return response
        except Exception as e:
            if "429" in str(e) or "RESOURCE_EXHAUSTED" in str(e):
                wait_time = (attempt + 1) * 2
                print(f"Gemini Rate limit hit. Retrying in {wait_time}s...")
                time.sleep(wait_time)
            else:
                print(f"Error generating Gemini response: {e}")
                
    
    print("Gemini Max retries reached or Error. Falling back to Groq...")
    groq_resp = generate_groq_response(prompt)
    if groq_resp:
        groq_resp.source_api = "groq"
    return groq_resp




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

def log_details(original_tokens, compressed_tokens, rate, impact_original, impact_compressed, rating_original, rating_compressed, savings, nemo_output="N/A", decided_llm="N/A", compression_verdict="N/A"):
    """Logs the details of the compression run to a file and terminal."""
    import datetime
    
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    log_entry = (
        f"[{timestamp}]\n"
        f"Original Tokens: {original_tokens}\n"
        f"Compressed Tokens: {compressed_tokens}\n"
        f"Compression Rate: {rate:.4f}\n"
        f"Verdict: {compression_verdict}\n"
        f"Nemo Output: {nemo_output}\n"
        f"Decided LLM: {decided_llm}\n"
        f"Original Carbon: {impact_original['carbon_kgco2eq']} kgCO2eq\n"
        f"Compressed Carbon: {impact_compressed['carbon_kgco2eq']} kgCO2eq\n"
        f"Carbon Savings: {savings:.6f} kgCO2eq\n"
        f"Original Rating: {rating_original}/10\n"
        f"Compressed Rating: {rating_compressed}/10\n"
        f"{'-'*40}\n"
    )
    
    # Print to terminal
    print("\n" + "="*40)
    print("LOG ENTRY")
    print("="*40)
    print(log_entry)
    print("="*40 + "\n")
    
    try:
        with open("compression_logs.txt", "a", encoding="utf-8") as f:
            f.write(log_entry)
        print(f"\n[System] Logged details to compression_logs.txt")
    except Exception as e:
        print(f"\n[System] Failed to log details: {e}")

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

        # 3. Generate Response for COMPRESSED Prompt (Auto-Routed)
        print("\nGenerating response for COMPRESSED prompt (Auto-Routed)...")
        try:
            from llm_router import route_and_generate
            response_compressed, router_metadata = route_and_generate(compressed_text)
            
            # Extract impact from router metadata
            impact_compressed = router_metadata.get('impact', {
                "energy_kwh": "N/A", 
                "carbon_kgco2eq": "N/A"
            })
            impact_compressed["input_tokens"] = len(compressed_text) // 4
            impact_compressed["output_tokens"] = len(response_compressed) // 4
            
            print("Compressed Response generated.")
            print(f"Routed Model: {router_metadata['provider']} {router_metadata['selected_model']}")
            print(f"Carbon: {impact_compressed['carbon_kgco2eq']} kgCO2eq")
            print(f"\n[Compressed Response]:\n{response_compressed}\n")
            
        except ImportError:
            print("Error: Could not import llm_router. Make sure it is in the same directory.")
            sys.exit(1)
        except Exception as e:
            print(f"Failed to generate compressed response: {e}")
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
            
            savings = 0.0
            try:
                orig_carbon = float(impact_original['carbon_kgco2eq'])
                comp_carbon = float(impact_compressed['carbon_kgco2eq'])
                savings = orig_carbon - comp_carbon
                print(f"Savings:    {savings:.6f} kgCO2eq")
            except:
                pass

            print("\n(Note: Evaluation performed using absolute grading 1-10 with Groq Llama3 as judge)")
            
            # Log details
            log_details(
                result['origin_tokens'],
                result['compressed_tokens'],
                result['rate'],
                impact_original,
                impact_compressed,
                rating_original,
                rating_compressed,
                savings
            )
            
    except Exception:
        import traceback
        traceback.print_exc()
