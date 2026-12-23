import math
import unittest

from tesseract_decoder_qpu import quantum_error_correction, quantumlib_metadata


def exact_three_qubit(p: float) -> float:
    return 3 * p**2 - 2 * p**3


class TesseractDecoderAdapterTests(unittest.TestCase):
    def test_metadata_names_upstream_package(self) -> None:
        meta = quantumlib_metadata()
        self.assertEqual(meta["repository"], "tesseract-decoder")
        self.assertEqual(meta["package"], "tesseract-decoder")
        self.assertEqual(meta["codes"], ["bit_flip", "phase_flip"])

    def test_bit_flip_sweep_matches_exact_rate_within_five_sigma(self) -> None:
        r = quantum_error_correction("bit_flip", [0.01, 0.05, 0.1, 0.3], shots=100_000, seed=7)
        self.assertEqual(r["code"], "bit_flip")
        self.assertEqual([row["physicalError"] for row in r["sweep"]], [0.01, 0.05, 0.1, 0.3])
        for row in r["sweep"]:
            exact = exact_three_qubit(row["physicalError"])
            sigma = math.sqrt(exact * (1 - exact) / row["shots"])
            self.assertLess(abs(row["logicalError"] - exact), 5 * sigma, row)

    def test_phase_flip_sweep_matches_exact_rate_within_five_sigma(self) -> None:
        r = quantum_error_correction("phase_flip", [0.02, 0.08], shots=100_000, seed=11)
        self.assertEqual(r["code"], "phase_flip")
        for row in r["sweep"]:
            exact = exact_three_qubit(row["physicalError"])
            sigma = math.sqrt(exact * (1 - exact) / row["shots"])
            self.assertLess(abs(row["logicalError"] - exact), 5 * sigma, row)

    def test_default_probe_is_two_point_bit_flip_sweep(self) -> None:
        r = quantum_error_correction()
        self.assertEqual(len(r["sweep"]), 2)
        for row in r["sweep"]:
            self.assertLess(row["logicalError"], row["physicalError"])

    def test_is_seeded(self) -> None:
        a = quantum_error_correction("bit_flip", [0.1], shots=10_000, seed=3)
        self.assertEqual(a, quantum_error_correction("bit_flip", [0.1], shots=10_000, seed=3))

    def test_rejects_bad_input(self) -> None:
        with self.assertRaises(ValueError):
            quantum_error_correction("invalid_code", [0.1])
        with self.assertRaises(ValueError):
            quantum_error_correction("bit_flip", [2.5])
        with self.assertRaises(ValueError):
            quantum_error_correction("bit_flip", [])

    def test_no_network_client_remains(self) -> None:
        import importlib.util

        self.assertIsNone(importlib.util.find_spec("tesseract_decoder_qpu.mcp_client"))


if __name__ == "__main__":
    unittest.main()
