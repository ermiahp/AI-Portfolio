from backend.schemas import FeedForwardStage, FeedForwardResponse

MODEL_CONFIGS = {
    "gpt2": {
        "model_name": "GPT-2 (124M)",
        "d_model": 768,
        "d_ff": 3072,
        "n_layers": 12,
        "n_heads": 12,
        "vocab_size": 50257,
    }
}


def get_stages(model: str = "gpt2") -> FeedForwardResponse:
    config = MODEL_CONFIGS.get(model)
    if config is None:
        raise ValueError(f"Unknown model: {model}. Supported: {list(MODEL_CONFIGS.keys())}")

    d = config["d_model"]
    ff = config["d_ff"]
    v = config["vocab_size"]

    stages = [
        FeedForwardStage(
            name="Input Embedding",
            description="Token IDs are mapped to dense vectors via learned embedding table, combined with positional embeddings.",
            input_dim=f"(batch, seq_len) token IDs",
            output_dim=f"(batch, seq_len, {d})",
            operation=f"Embedding lookup: vocab {v} x {d}",
            activation=None,
        ),
        FeedForwardStage(
            name="LayerNorm 1",
            description="Pre-attention layer normalization stabilizes activations before self-attention.",
            input_dim=f"(batch, seq_len, {d})",
            output_dim=f"(batch, seq_len, {d})",
            operation="Layer normalization with learned gain and bias",
            activation=None,
        ),
        FeedForwardStage(
            name="Multi-Head Attention",
            description="Causal self-attention computes weighted combinations of value vectors using query-key dot products across multiple heads.",
            input_dim=f"(batch, seq_len, {d})",
            output_dim=f"(batch, seq_len, {d})",
            operation=f"{config['n_heads']} heads, each {d // config['n_heads']}d. Q, K, V projections + output projection.",
            activation=None,
        ),
        FeedForwardStage(
            name="Residual Add 1",
            description="Skip connection adds the attention output back to the input, preserving gradient flow.",
            input_dim=f"(batch, seq_len, {d}) x 2",
            output_dim=f"(batch, seq_len, {d})",
            operation="Element-wise addition of input and attention output",
            activation=None,
        ),
        FeedForwardStage(
            name="LayerNorm 2",
            description="Pre-FFN layer normalization stabilizes activations before the feed-forward network.",
            input_dim=f"(batch, seq_len, {d})",
            output_dim=f"(batch, seq_len, {d})",
            operation="Layer normalization with learned gain and bias",
            activation=None,
        ),
        FeedForwardStage(
            name="FFN Expand",
            description="First linear layer of the feed-forward network expands the hidden dimension by 4x.",
            input_dim=f"(batch, seq_len, {d})",
            output_dim=f"(batch, seq_len, {ff})",
            operation=f"Linear: {d} -> {ff} (weights: {d}x{ff} + bias)",
            activation=None,
        ),
        FeedForwardStage(
            name="GELU Activation",
            description="Gaussian Error Linear Unit applies a smooth non-linearity, allowing the network to learn complex patterns.",
            input_dim=f"(batch, seq_len, {ff})",
            output_dim=f"(batch, seq_len, {ff})",
            operation="GELU(x) = x * Phi(x)",
            activation="gelu",
        ),
        FeedForwardStage(
            name="FFN Contract",
            description="Second linear layer projects the expanded representation back to the model dimension.",
            input_dim=f"(batch, seq_len, {ff})",
            output_dim=f"(batch, seq_len, {d})",
            operation=f"Linear: {ff} -> {d} (weights: {ff}x{d} + bias)",
            activation=None,
        ),
        FeedForwardStage(
            name="Residual Add 2",
            description="Skip connection adds the FFN output back to the input, forming the complete transformer block.",
            input_dim=f"(batch, seq_len, {d}) x 2",
            output_dim=f"(batch, seq_len, {d})",
            operation="Element-wise addition of input and FFN output",
            activation=None,
        ),
        FeedForwardStage(
            name="LM Head",
            description="Final linear projection maps hidden states to vocabulary logits for next-token prediction.",
            input_dim=f"(batch, seq_len, {d})",
            output_dim=f"(batch, seq_len, {v})",
            operation=f"Linear: {d} -> {v} (weight tied with embedding)",
            activation=None,
        ),
    ]

    return FeedForwardResponse(
        model_name=config["model_name"],
        d_model=d,
        d_ff=ff,
        n_layers=config["n_layers"],
        n_heads=config["n_heads"],
        vocab_size=v,
        stages=stages,
    )
