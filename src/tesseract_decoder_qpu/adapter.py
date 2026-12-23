"""tesseract-decoder sweeps computed locally with the upstream stim and tesseract-decoder packages."""

from __future__ import annotations

from importlib.metadata import version
from typing import Any, Sequence

import numpy as np
import stim
from tesseract_decoder import tesseract

REPOSITORY = "tesseract-decoder"
UPSTREAM = "https://github.com/quantumlib/tesseract-decoder"
# code -> (reset/measure basis, error channel) of the three-qubit repetition code.
CODES = {"bit_flip": ("Z", "X_ERROR"), "phase_flip": ("X", "Z_ERROR")}


def _circuit(code: str, p: float) -> stim.Circuit:
    basis, channel = CODES[code]
    return stim.Circuit(
        f"""
        R{basis} 0 1 2
        {channel}({p}) 0 1 2
        M{basis} 0 1 2
        DETECTOR rec[-3] rec[-2]
        DETECTOR rec[-2] rec[-1]
        OBSERVABLE_INCLUDE(0) rec[-1]
        """
    )


def quantum_error_correction(
    code: str = "bit_flip",
    sweep: Sequence[float] = (0.05, 0.1),
    shots: int = 100_000,
    seed: int | None = None,
) -> dict[str, Any]:
    """Sample the three-qubit `code` at each p of `sweep` with stim and decode every shot with tesseract."""
    if code not in CODES:
        raise ValueError(f"unknown code {code!r}; expected one of {', '.join(CODES)}")
    if not sweep:
        raise ValueError("sweep must name at least one p")
    if shots < 1:
        raise ValueError(f"shots must be at least 1, got {shots}")
    for p in sweep:
        if not 0 <= p <= 1:
            raise ValueError(f"p must be between 0 and 1, got {p}")
    rows = []
    for p in sweep:
        circuit = _circuit(code, p)
        decoder = tesseract.TesseractConfig(dem=circuit.detector_error_model()).compile_decoder()
        dets, obs = circuit.compile_detector_sampler(seed=seed).sample(shots, separate_observables=True)
        errors = int(np.count_nonzero(np.any(np.asarray(decoder.decode_batch(dets)) != obs, axis=1)))
        rows.append({"physicalError": p, "shots": shots, "logicalErrors": errors, "logicalError": errors / shots})
    return {
        "repository": REPOSITORY,
        "code": code,
        "seed": seed,
        "sweep": rows,
        "tesseract-decoder": version("tesseract-decoder"),
        "stim": version("stim"),
    }


def quantumlib_metadata() -> dict[str, Any]:
    return {
        "repository": REPOSITORY,
        "upstream": UPSTREAM,
        "package": "tesseract-decoder",
        "version": version("tesseract-decoder"),
        "codes": list(CODES),
    }
