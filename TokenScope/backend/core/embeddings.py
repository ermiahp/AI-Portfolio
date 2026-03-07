from __future__ import annotations

import json
import threading
from pathlib import Path

import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics.pairwise import cosine_similarity
from starlette.concurrency import run_in_threadpool

from backend.config import settings
from backend.exceptions import ModelLoadError
from backend.schemas import EmbedPoint, EmbedResponse

_model = None
_model_lock = threading.Lock()

DATA_DIR = Path(__file__).parent.parent / "data"


def _get_model():
    global _model
    if _model is None:
        with _model_lock:
            if _model is None:
                try:
                    from sentence_transformers import SentenceTransformer
                    _model = SentenceTransformer(settings.embedding_model_name)
                except Exception as e:
                    raise ModelLoadError(f"Failed to load embedding model: {e}")
    return _model


def _compute_embeddings(texts: list[str], method: str, n_components: int) -> EmbedResponse:
    model = _get_model()
    raw_embeddings = model.encode(texts, convert_to_numpy=True)

    sim_matrix = cosine_similarity(raw_embeddings).tolist()

    n_samples = len(texts)
    if n_samples < n_components:
        coords = np.zeros((n_samples, n_components))
        coords[:, :raw_embeddings.shape[1]] = raw_embeddings[:, :n_components]
    else:
        try:
            if method == "umap":
                from umap import UMAP
                reducer = UMAP(
                    n_components=n_components,
                    n_neighbors=min(15, n_samples - 1),
                    min_dist=0.1,
                    random_state=42,
                )
                coords = reducer.fit_transform(raw_embeddings)
            else:
                from sklearn.manifold import TSNE
                perplexity = min(30, max(1, n_samples - 1))
                reducer = TSNE(
                    n_components=min(n_components, 3),
                    perplexity=perplexity,
                    random_state=42,
                )
                coords = reducer.fit_transform(raw_embeddings)
                if coords.shape[1] < n_components:
                    pad = np.zeros((n_samples, n_components - coords.shape[1]))
                    coords = np.hstack([coords, pad])
        except Exception:
            from sklearn.decomposition import PCA
            reducer = PCA(n_components=min(n_components, n_samples, raw_embeddings.shape[1]))
            coords = reducer.fit_transform(raw_embeddings)
            if coords.shape[1] < n_components:
                pad = np.zeros((n_samples, n_components - coords.shape[1]))
                coords = np.hstack([coords, pad])

    n_clusters = max(2, min(n_samples // 2, 5))
    if n_samples < n_clusters:
        labels = list(range(n_samples))
    else:
        km = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
        labels = km.fit_predict(raw_embeddings).tolist()

    points = []
    for i, text in enumerate(texts):
        points.append(EmbedPoint(
            text=text,
            x=float(coords[i][0]),
            y=float(coords[i][1]),
            z=float(coords[i][2]) if n_components >= 3 else 0.0,
            cluster_label=int(labels[i]),
        ))

    return EmbedResponse(points=points, method=method, similarity_matrix=sim_matrix)


async def generate_embeddings(texts: list[str], method: str = "umap", n_components: int = 3) -> EmbedResponse:
    return await run_in_threadpool(_compute_embeddings, texts, method, n_components)


def load_demo_embeddings() -> EmbedResponse:
    data = json.loads((DATA_DIR / "demo_embeddings.json").read_text())
    return EmbedResponse(**data)
