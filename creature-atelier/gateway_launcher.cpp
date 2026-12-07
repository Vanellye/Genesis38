#include <cerrno>
#include <csignal>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <stdio.h>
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
        if (nullfd >= 0) {
            dup2(nullfd, STDOUT_FILENO);
            dup2(nullfd, STDERR_FILENO);
            close(nullfd);
        }
        execlp("curl", "curl", "-fsS", "--max-time", "2", url,
               static_cast<char *>(NULL));
        _exit(127);
    }
    int status = 0;
    while (waitpid(pid, &status, 0) < 0) {
        if (errno == EINTR) continue;
        return false;
    }
    return WIFEXITED(status) && WEXITSTATUS(status) == 0;
}

static void redirect_log(const char *filename) {
    int logfd = open(filename, O_WRONLY | O_CREAT | O_APPEND, 0600);
    if (logfd < 0) {
        dprintf(STDERR_FILENO, "Cannot open %s: %s\n", filename, strerror(errno));
        return;
    }
    dup2(logfd, STDOUT_FILENO);
    dup2(logfd, STDERR_FILENO);
    close(logfd);
}

static void exec_python(const char *script) {
    // Termux commonly provides python3; retain python as a compatibility fallback.
    execlp("python3", "python3", "-u", script, static_cast<char *>(NULL));
    if (errno != ENOENT) {
        dprintf(STDERR_FILENO, "python3 could not execute %s: %s\n", script, strerror(errno));
        _exit(127);
    }
    execlp("python", "python", "-u", script, static_cast<char *>(NULL));
    dprintf(STDERR_FILENO, "Neither python3 nor python could execute %s: %s\n",
            script, strerror(errno));
    _exit(127);
}

static pid_t spawn_quantum() {
    pid_t pid = fork();
    if (pid != 0) return pid;
    redirect_log("genesis38-quantum.log");
    exec_python("quantum_service.py");
    return -1;
}

static pid_t spawn_gateway() {
    pid_t pid = fork();
    if (pid != 0) return pid;
    redirect_log("genesis38-gateway.log");
    exec_python("local_gateway.py");
    return -1;
}

int main(int argc, char **argv) {
    const char *root = argc > 1 ? argv[1] : ".";
    if (chdir(root) != 0) {
        std::cerr << "Cannot enter Atelier directory: " << std::strerror(errno) << "\n";
        return 2;
    }
    if (access("local_gateway.py", R_OK) != 0) {
        std::cerr << "Missing or unreadable local_gateway.py in " << root << "\n";
        return 2;
    }

    std::signal(SIGINT, stop_children);
    std::signal(SIGTERM, stop_children);

    if (!probe("http://127.0.0.1:8788/health")) {
        if (access("quantum_service.py", R_OK) != 0) {
            std::cerr << "Quantum is offline and quantum_service.py is missing; continuing without it.\n";
        } else {
            std::cout << "Quantum service not healthy; starting one instance.\n" << std::flush;
            quantum_child = spawn_quantum();
            if (quantum_child < 0) {
                std::cerr << "Could not fork Quantum service: " << std::strerror(errno) << "\n";
                quantum_child = -1;
            }
            bool ready = false;
            for (int i = 0; i < 30 && quantum_child > 0; ++i) {
                if (probe("http://127.0.0.1:8788/health")) {
                    ready = true;
                    break;
                }
                int child_status = 0;
                pid_t state = waitpid(quantum_child, &child_status, WNOHANG);
                if (state == quantum_child) {
                    std::cerr << "Quantum child exited during startup; see genesis38-quantum.log\n";
                    quantum_child = -1;
                    break;
                }
                sleep(1);
            }
            if (!ready) std::cerr << "WARNING: Quantum service not ready; see genesis38-quantum.log\n";
        }
    } else {
        std::cout << "Quantum service already healthy; no duplicate started.\n";
    }

    if (probe("http://127.0.0.1:8080/health") ||
        probe("http://127.0.0.1:8080/")) {
        std::cout << "An Atelier HTTP server already responds on 127.0.0.1:8080.\n";
        std::cout << "No duplicate gateway started.\n";
        // Do not terminate a Quantum process that this launcher just started.
        quantum_child = -1;
        return 0;
    }

    std::cout << "Starting Atelier gateway on 127.0.0.1:8080.\n"
              << "Gateway diagnostics: genesis38-gateway.log\n"
              << "Local AI remains owned by the existing Termux:Boot supervisor.\n"
              << std::flush;

    gateway_child = spawn_gateway();
    if (gateway_child < 0) {
        std::cerr << "Could not fork gateway: " << std::strerror(errno) << "\n";
        if (quantum_child > 0) kill(quantum_child, SIGTERM);
        return 3;
    }

    int status = 0;
    pid_t waited;
    do {
        waited = waitpid(gateway_child, &status, 0);
    } while (waited < 0 && errno == EINTR);
    gateway_child = -1;

    if (waited < 0) {
        std::cerr << "Could not wait for gateway child: " << std::strerror(errno) << "\n";
        if (quantum_child > 0) kill(quantum_child, SIGTERM);
        return 4;
    }
    if (quantum_child > 0) {
        // Quantum is a sibling service; leave it running when the gateway exits.
        quantum_child = -1;
    }
    if (WIFEXITED(status)) {
        int code = WEXITSTATUS(status);
        if (code != 0) std::cerr << "Gateway exited with code " << code
                                 << "; inspect genesis38-gateway.log\n";
        return code;
    }
    std::cerr << "Gateway exited after a signal; inspect genesis38-gateway.log\n";
    return 4;
}
