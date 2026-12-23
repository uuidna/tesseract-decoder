"""JSON command line: python -m tesseract_decoder_qpu metadata | quantum_error_correction <code> <p,p,...> [shots] [seed]."""

from __future__ import annotations

import json
import sys

from .adapter import quantum_error_correction, quantumlib_metadata


def main(argv: list[str]) -> int:
    try:
        if argv[:1] == ["metadata"] and len(argv) == 1:
            result = quantumlib_metadata()
        elif argv[:1] == ["quantum_error_correction"] and 3 <= len(argv) <= 5:
            sweep = [float(p) for p in argv[2].split(",") if p]
            result = quantum_error_correction(argv[1], sweep, *map(int, argv[3:]))
        else:
            raise ValueError("usage: metadata | quantum_error_correction <code> <p,p,...> [shots] [seed]")
    except ValueError as error:
        print(json.dumps({"error": str(error)}))
        return 2
    print(json.dumps(result))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
