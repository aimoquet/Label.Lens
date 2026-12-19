from dataclasses import dataclass
from difflib import SequenceMatcher
import logging
import re

import numpy as np

from app.config import settings
from app.db.models import Ingredient
from app.db.seed import normalize_ingredient_key

logger = logging.getLogger(__name__)


@dataclass
class MatchResult:
    ingredient: Ingredient | None
    matched_via: str  # exact | synonym | semantic | fuzzy | unmatched
    score: float


class IngredientMatcher:
    """Match raw label ingredient names to curated DB entries via exact, synonym, and semantic lookup."""

    def __init__(self, ingredients: list[Ingredient]) -> None:
        self.ingredients = ingredients
        self._exact_map: dict[str, Ingredient] = {}
        self._synonym_map: dict[str, Ingredient] = {}
        self._corpus_phrases: list[str] = []
        self._corpus_owners: list[Ingredient] = []

        for item in ingredients:
            norm_name = normalize_ingredient_key(item.name)
            if norm_name:
                self._exact_map[norm_name] = item
                self._corpus_phrases.append(norm_name)
                self._corpus_owners.append(item)
            for syn in item.synonyms or []:
                norm_syn = normalize_ingredient_key(syn)
                if norm_syn:
                    self._synonym_map.setdefault(norm_syn, item)
                    self._corpus_phrases.append(norm_syn)
                    self._corpus_owners.append(item)

    @staticmethod
    def _candidate_variants(raw_name: str) -> list[str]:
        """Generate normalized candidates including stripped parentheticals and inner codes (e.g., E621)."""
        variants: list[str] = []
        base = normalize_ingredient_key(raw_name)
        if base:
            variants.append(base)

        # Without parenthetical content: "Monosodium Glutamate (E621)" -> "monosodium glutamate"
        without_parens = re.sub(r"\([^)]*\)", " ", raw_name)
        norm_no_parens = normalize_ingredient_key(without_parens)
        if norm_no_parens and norm_no_parens not in variants:
            variants.append(norm_no_parens)

        # Inside parentheticals: "Edible Vegetable Oil (Palm Oil)" -> "palm oil", "(E621)" -> "e621"
        for inner in re.findall(r"\(([^)]+)\)", raw_name):
            norm_inner = normalize_ingredient_key(inner)
            if norm_inner and norm_inner not in variants:
                variants.append(norm_inner)

        return variants

    def match(self, raw_name: str) -> MatchResult:
        variants = self._candidate_variants(raw_name)
        if not variants:
            return MatchResult(ingredient=None, matched_via="unmatched", score=0.0)

        # 1. Exact name match
        for cand in variants:
            if cand in self._exact_map:
                return MatchResult(ingredient=self._exact_map[cand], matched_via="exact", score=1.0)

        # 2. Exact synonym match
        for cand in variants:
            if cand in self._synonym_map:
                return MatchResult(ingredient=self._synonym_map[cand], matched_via="synonym", score=0.98)

        # 3. Substring containment for multi-word label descriptions (e.g., "Refined Palm Oil Blend")
        primary = variants[0]
        for phrase, owner in zip(self._corpus_phrases, self._corpus_owners):
            if len(phrase) >= 5 and (f" {phrase} " in f" {primary} "):
                return MatchResult(ingredient=owner, matched_via="synonym", score=0.92)

        # 4. Sentence Transformers semantic similarity (lazy singleton)
        semantic_hit = _SemanticIndex.match(primary, self._corpus_phrases, self._corpus_owners)
        if semantic_hit is not None:
            return semantic_hit

        # 5. Offline deterministic fuzzy fallback (difflib)
        best_ratio = 0.0
        best_owner: Ingredient | None = None
        for cand in variants:
            for phrase, owner in zip(self._corpus_phrases, self._corpus_owners):
                if len(cand) < 4 or len(phrase) < 4:
                    continue
                ratio = SequenceMatcher(None, cand, phrase).ratio()
                if ratio > best_ratio:
                    best_ratio = ratio
                    best_owner = owner

        if best_owner is not None and best_ratio >= 0.86:
            return MatchResult(ingredient=best_owner, matched_via="fuzzy", score=round(best_ratio, 3))

        return MatchResult(ingredient=None, matched_via="unmatched", score=0.0)


class _SemanticIndex:
    """Lazy Sentence Transformers embedder with graceful offline fallback."""

    _model = None
    _load_attempted = False
    _cached_phrases: tuple[str, ...] = ()
    _cached_embeddings: np.ndarray | None = None

    @classmethod
    def _get_model(cls):
        if cls._load_attempted:
            return cls._model
        cls._load_attempted = True
        try:
            from sentence_transformers import SentenceTransformer

            cls._model = SentenceTransformer(
                settings.sentence_transformer_model,
                local_files_only=False,
            )
        except Exception as exc:
            logger.info(
                "SentenceTransformer '%s' unavailable (%s); using fuzzy fallback.",
                settings.sentence_transformer_model,
                exc,
            )
            cls._model = None
        return cls._model

    @classmethod
    def match(
        cls,
        query: str,
        corpus_phrases: list[str],
        corpus_owners: list[Ingredient],
        threshold: float = 0.80,
    ) -> MatchResult | None:
        model = cls._get_model()
        if model is None or not corpus_phrases:
            return None

        try:
            phrase_tuple = tuple(corpus_phrases)
            if cls._cached_phrases != phrase_tuple or cls._cached_embeddings is None:
                cls._cached_embeddings = model.encode(
                    corpus_phrases,
                    normalize_embeddings=True,
                    show_progress_bar=False,
                )
                cls._cached_phrases = phrase_tuple

            query_vec = model.encode(
                [query],
                normalize_embeddings=True,
                show_progress_bar=False,
            )[0]
            scores = np.dot(cls._cached_embeddings, query_vec)
            best_idx = int(np.argmax(scores))
            best_score = float(scores[best_idx])
            if best_score >= threshold:
                return MatchResult(
                    ingredient=corpus_owners[best_idx],
                    matched_via="semantic",
                    score=round(best_score, 3),
                )
        except Exception as exc:
            logger.warning("Semantic matching failed (%s); falling back to fuzzy.", exc)
        return None
