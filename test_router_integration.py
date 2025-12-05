from llm_router import route_and_generate
import sys

def test_router():
    print("Testing route_and_generate...")
    prompt = "What is the capital of France?"
    
    try:
        response_text, metadata = route_and_generate(prompt)
        
        print("\nResponse Text:", response_text)
        print("\nMetadata:")
        for k, v in metadata.items():
            print(f"{k}: {v}")
            
        if 'impact' in metadata:
            print("\nImpact Data:")
            print(metadata['impact'])
            
            if metadata['impact']['carbon_kgco2eq'] != "N/A":
                print("\nSUCCESS: Carbon impact captured.")
            else:
                print("\nWARNING: Carbon impact is N/A (EcoLogits might not be tracking or model not supported).")
        else:
            print("\nFAILURE: Impact data missing from metadata.")
            
    except Exception as e:
        print(f"\nError: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_router()
