CXX ?= clang++
CXXFLAGS ?= -std=c++17 -O2 -Wall -Wextra -Iinclude
LDFLAGS ?= -lcurl

build/test_adapter: src/qpu_mcp_client.cpp src/adapter.cpp tests/test_adapter.cpp include/qpu_adapter.hpp
	@mkdir -p build
	$(CXX) $(CXXFLAGS) src/qpu_mcp_client.cpp src/adapter.cpp tests/test_adapter.cpp -o build/test_adapter $(LDFLAGS)

.PHONY: test clean
test: build/test_adapter
	./build/test_adapter

clean:
	rm -rf build
