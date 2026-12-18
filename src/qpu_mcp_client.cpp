#include "qpu_adapter.hpp"

#include <curl/curl.h>
#include <cstdlib>
#include <sstream>
#include <stdexcept>

namespace qpu_adapter {
namespace {

size_t write_cb(void* contents, size_t size, size_t nmemb, void* userp) {
  auto* out = static_cast<std::string*>(userp);
  out->append(static_cast<const char*>(contents), size * nmemb);
  return size * nmemb;
}

std::string extract_sse_data(const std::string& body) {
  std::istringstream iss(body);
  std::string line;
  while (std::getline(iss, line)) {
    if (!line.empty() && line.back() == '\r') line.pop_back();
    if (line.rfind("data: ", 0) == 0) {
      return line.substr(6);
    }
  }
  return body;
}

std::string escape_json(const std::string& input) {
  std::string out;
  out.reserve(input.size() + 8);
  for (char c : input) {
    if (c == '\\') out += "\\\\";
    else if (c == '"') out += "\\\"";
    else if (c == '\n') out += "\\n";
    else out += c;
  }
  return out;
}

}  // namespace

McpReply call_qpu_tool(
    const std::string& tool_name,
    const std::string& arguments_json,
    const std::string& endpoint) {
  const char* env_url = std::getenv("QPU_MCP_URL");
  const std::string target = (env_url && *env_url) ? std::string(env_url) : endpoint;

  CURL* curl = curl_easy_init();
  if (!curl) throw std::runtime_error("Failed to initialize libcurl");

  std::string payload =
      std::string("{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/call\",\"params\":{\"name\":\"") +
      escape_json(tool_name) + "\",\"arguments\":" + arguments_json + "}}";

  std::string body;
  long http_code = 0;

  struct curl_slist* headers = nullptr;
  headers = curl_slist_append(headers, "Content-Type: application/json");
  headers = curl_slist_append(headers, "Accept: application/json, text/event-stream");
  headers = curl_slist_append(headers, "User-Agent: uuidna-qpu-adapter/1.1.1");

  curl_easy_setopt(curl, CURLOPT_URL, target.c_str());
  curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
  curl_easy_setopt(curl, CURLOPT_POSTFIELDS, payload.c_str());
  curl_easy_setopt(curl, CURLOPT_POSTFIELDSIZE, static_cast<long>(payload.size()));
  curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, write_cb);
  curl_easy_setopt(curl, CURLOPT_WRITEDATA, &body);
  curl_easy_setopt(curl, CURLOPT_TIMEOUT, 30L);

  const char* ca_bundle = std::getenv("SSL_CERT_FILE");
  if (!ca_bundle || !*ca_bundle) ca_bundle = std::getenv("CURL_CA_BUNDLE");
  if (ca_bundle && *ca_bundle) {
    curl_easy_setopt(curl, CURLOPT_CAINFO, ca_bundle);
  }

  CURLcode res = curl_easy_perform(curl);
  curl_easy_getinfo(curl, CURLINFO_RESPONSE_CODE, &http_code);
  curl_slist_free_all(headers);
  curl_easy_cleanup(curl);

  if (res != CURLE_OK) {
    throw std::runtime_error(std::string("curl error: ") + curl_easy_strerror(res));
  }
  if (http_code < 200 || http_code >= 300) {
    throw std::runtime_error("HTTP error " + std::to_string(http_code) + ": " + body);
  }
  return McpReply{http_code, body, extract_sse_data(body)};
}

}  // namespace qpu_adapter
