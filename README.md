# tesseract-decoder · QPU Adapter

Search-based decoder for quantum error correction (QEC) written in C++ and Python.

- **Upstream model**: <https://github.com/quantumlib/tesseract-decoder>
- **Primary language**: C++
- **QPU endpoint**: <https://qpu.uuidna.com/api/mcp>
- **QPU tools**: `quantum-error-correction`, `algorithm`
- **QPU register address**: `13978646-7587-33ba-9ad4-b136d0732d61`

## Test

```bash
npm run test:native   # make test
npm test              # node --test tests/adapter.test.ts
```

## Licence

CC-BY-NC-ND-4.0, the licence of the qpu service ([LICENSE](LICENSE)).

## QPU capacity

The QPU register's capacity, read live and multiplied out level by level (122 qubits in one UUID, 32 in a handle, 2^32 handles): see [QPU-CAPACITY.md](QPU-CAPACITY.md) and `node qpu-capacity.mjs`.
