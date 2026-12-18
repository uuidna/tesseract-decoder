#include "qpu_adapter.hpp"
#include <cassert>
#include <iostream>

int main() {
  auto meta = qpu_adapter::quantumlib_metadata("tesseract-decoder");
  assert(meta.http_status == 200);
  assert(meta.data_json.find("\"name\":\"tesseract-decoder\"") != std::string::npos);
  assert(meta.data_json.find("\"sealed\":true") != std::string::npos);

  auto probe = qpu_adapter::run_model_probe();
  assert(probe.http_status == 200);
  assert(probe.data_json.find("\"sweep\":[") != std::string::npos);

  auto pf = qpu_adapter::call_qpu_tool("quantum-error-correction", "{\"code\":\"phase_flip\",\"channel\":\"phase_flip\",\"sweep\":[0.02,0.08]}");
  assert(pf.http_status == 200);
  assert(pf.data_json.find("\"code\":\"phase_flip\"") != std::string::npos);

  auto steane = qpu_adapter::call_qpu_tool("algorithm", "{\"name\":\"steane\"}");
  assert(steane.http_status == 200);
  assert(steane.data_json.find("\"corrected\":14") != std::string::npos);

  std::cout << "tesseract-decoder C++ adapter full checks passed (" << qpu_adapter::kAdapterVersion << ")\n";
  return 0;
}
