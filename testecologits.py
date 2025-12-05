from ecologits import EcoLogits

eco = EcoLogits()

# Estimated parameter sizes (placeholder values)
# These do NOT represent actual Google Gemini parameters.
MODEL_PARAMS = {
    "gemini-2.5-flash":       8_000_000_000,   # estimated small model
    "gemini-2.5-flash-lite":  4_000_000_000,   # estimated tiny model
    "gemini-2.5-pro":         60_000_000_000,  # estimated large model
}

def estimate_manual(model_name, input_tokens, output_tokens):
    params = MODEL_PARAMS.get(model_name)

    if params is None:
        raise ValueError(f"Unknown model: {model_name}")

    result = eco.estimate(
        model=model_name,
        family="gemini",
        params=params,           # REQUIRED when using unsupported models
        input_tokens=input_tokens,
        output_tokens=output_tokens
    )

    return result


# ---- TEST CALLS ----

print("\n--- Gemini 2.5 Flash ---")
print(estimate_manual("gemini-2.5-flash", 200, 100))

print("\n--- Gemini 2.5 Flash Lite ---")
print(estimate_manual("gemini-2.5-flash-lite", 200, 100))

print("\n--- Gemini 2.5 Pro ---")
print(estimate_manual("gemini-2.5-pro", 200, 100))
