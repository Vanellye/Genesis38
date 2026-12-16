#include <cerrno>
#include <csignal>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <string>
#include <sys/types.h>
#include <sys/wait.h>
#include <fcntl.h>
#include <unistd.h>

static volatile sig_atomic_t quantum_child = -1;
static volatile sig_atomic_t gateway_child = -1;

static void stop_children(int signal_number) {
    if (gateway_child > 0) kill(gateway_child, SIGTERM);
    if (quantum_child > 0) kill(quantum_child, SIGTERM);
    _exit(128 + signal_number);
}

static bool probe(const char *url) {
    pid_t pid = fork();
    if (pid < 0) return false;
    if (pid == 0) {
        int nullfd = open("/dev/null", O_WRONLY);
        if (nullfd >= 0) { dup2(nullfd, STDOUT_FILENO); dup2(nullfd, STDERR_FILENO); close(nullfd); }
        execlp("curl", "curl", "-fsS", "--max-time", "2", url, static_cast<char *>(NULL));
        _exit(127);
    }
    int status = 0;
    if (waitpid(pid, &status, 0) < 0) return false;
    return WIFEXITED(status) && WEXITSTATUS(status) == 0;
}

static pid_t spawn_quantum() {
    pid_t pid = fork();
    if (pid != 0) return pid;
    int logfd = open("genesis38-quantum.log", O_WRONLY | O_CREAT | O_APPEND, 0600);
    if (logfd >= 0) { dup2(logfd, STDOUT_FILENO); dup2(logfd, STDERR_FILENO); close(logfd); }
    execlp("python", "python", "quantum_service.py", static_cast<char *>(NULL));
    _exit(127);
}

static pid_t spawn_gateway() {
    pid_t pid = fork();
    if (pid != 0) return pid;
    execlp("python", "python", "local_gateway.py", static_cast<char *>(NULL));
    _exit(127);
}

int main(int argc, char **argv) {
    const char *root = argc > 1 ? argv[1] : ".";
    if (chdir(root) != 0) {
        std::cerr << "Cannot enter Atelier directory: " << std::strerror(errno) << "\n";
        return 2;
    }
    if (access("local_gateway.py", R_OK) != 0 || access("quantum_service.py", R_OK) != 0) {
        std::cerr << "Missing local_gateway.py or quantum_service.py in " << root << "\n";
        return 2;
    }

    std::signal(SIGINT, stop_children);
    std::signal(SIGTERM, stop_children);

    if (!probe("http://127.0.0.1:8788/health")) {
        std::cout << "Quantum service not healthy; starting one instance.\n";
        quantum_child = spawn_quantum();
        if (quantum_child < 0) {
            std::cerr << "Could not start Quantum service: " << std::strerror(errno) << "\n";
            quantum_child = -1;
        }
        bool ready = false;
        for (int i = 0; i < 20; ++i) {
            if (probe("http://127.0.0.1:8788/health")) { ready = true; break; }
            sleep(1);
        }
        if (!ready) std::cerr << "WARNING: Quantum service not ready; see genesis38-quantum.log\n";
    } else {
        std::cout << "Quantum service already healthy; no duplicate started.\n";
    }

    // 1.6.5 gateways do not expose /health; the root probe catches them too.
    if (probe("http://127.0.0.1:8080/health") || probe("http://127.0.0.1:8080/")) {
        std::cout << "An Atelier HTTP server already responds on 127.0.0.1:8080.\n";
        std::cout << "No duplicate gateway started. Stop the old Termux session and rerun to load this build.\n";
        // A newly-started Quantum service is intentionally left running.
        quantum_child = -1;
        return 0;
    }

    std::cout << "Starting Atelier gateway on 127.0.0.1:8080.\n";
    std::cout << "Local AI remains owned exclusively by the existing Termux:Boot supervisor.\n";
    gateway_child = spawn_gateway();
    if (gateway_child < 0) {
        std::cerr << "Could not start gateway: " << std::strerror(errno) << "\n";
        if (quantum_child > 0) kill(quantum_child, SIGTERM);
        return 3;
    }

    int status = 0;
    while (waitpid(gateway_child, &status, 0) < 0 && errno == EINTR) {}
    gateway_child = -1;
    if (quantum_child > 0) {
        kill(quantum_child, SIGTERM);
        waitpid(quantum_child, NULL, WNOHANG);
        quantum_child = -1;
    }
    if (WIFEXITED(status)) return WEXITSTATUS(status);
    return 4;
}
