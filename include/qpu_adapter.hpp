#pragma once

#include <string>

namespace qpu_adapter {

inline constexpr const char* kAdapterVersion = "1.1.1";
inline constexpr const char* kQpuVersion = "1.1.1";

struct McpReply {
  long http_status;
  std::string raw_body;
  std::string data_json;
};

McpReply call_qpu_tool(
    const std::string& tool_name,
    const std::string& arguments_json,
    const std::string& endpoint = "https://qpu.uuidna.com/api/mcp");

McpReply quantumlib_metadata(const std::string& repository);
McpReply run_model_probe();

}  // namespace qpu_adapter
