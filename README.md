# tesseract-decoder · QPU Adapter

Search-based decoder for quantum error correction (QEC) written in C++ and Python.

- **Upstream model**: <https://github.com/quantumlib/tesseract-decoder>
- **Primary language**: C++
- **Computed by**: the upstream `stim` and `tesseract-decoder` packages, locally (`quantum_error_correction`: bit_flip, phase_flip); no network call

## Test

```bash
npm run test:native   # PYTHONPATH=src ${PYTHON:-python3} -m unittest discover -s tests -v (Python ≥ 3.10 with stim and tesseract-decoder installed)
npm test              # node --test tests/adapter.test.ts
```
