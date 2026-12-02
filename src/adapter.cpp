#include "qpu_adapter.hpp"

namespace qpu_adapter {

McpReply quantumlib_metadata(const std::string& repository) {
  return call_qpu_tool("quantumlib", "{\"repository\":\"" + repository + "\",\"documentation\":true}");
}

McpReply run_model_probe() {
  return call_qpu_tool("quantum-error-correction", "{\"code\":\"bit_flip\",\"channel\":\"bit_flip\",\"sweep\":[0.05,0.1]}");
}

}  // namespace qpu_adapter
