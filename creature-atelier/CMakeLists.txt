cmake_minimum_required(VERSION 3.16)
project(Genesis38Gateway VERSION 1.6.6 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 11)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_executable(genesis38-gateway-launcher gateway_launcher.cpp)
target_compile_options(genesis38-gateway-launcher PRIVATE -Wall -Wextra -Wpedantic)
install(TARGETS genesis38-gateway-launcher RUNTIME DESTINATION bin)
