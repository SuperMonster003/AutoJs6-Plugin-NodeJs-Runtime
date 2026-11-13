#pragma once

#include <android/log.h>
#include <dlfcn.h>
#include <jni.h>
#include <unistd.h>

#include "node.h"
#include "node_version.h"
#include "uv.h"
#include "node_bridge/payload_utils.h"

#include <cerrno>
#include <cctype>
#include <cinttypes>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <chrono>
#include <cstdint>
#include <exception>
#include <memory>
#include <mutex>
#include <sstream>
#include <string>
#include <string_view>
#include <thread>
#include <utility>
#include <vector>

#ifndef AUTOJS6_NODE_ANDROID_ABI
#define AUTOJS6_NODE_ANDROID_ABI "unknown"
#endif

#ifndef AUTOJS6_NODE_ENABLE_EMBEDDED_LIFECYCLE_PROBE
#define AUTOJS6_NODE_ENABLE_EMBEDDED_LIFECYCLE_PROBE 0
#endif

#ifndef AUTOJS6_NODE_ENABLE_EMBEDDED_SCRIPT_EXECUTION
#define AUTOJS6_NODE_ENABLE_EMBEDDED_SCRIPT_EXECUTION 0
#endif

#ifndef AUTOJS6_NODE_BRIDGE_LINKS_LIBNODE
#define AUTOJS6_NODE_BRIDGE_LINKS_LIBNODE 0
#endif


namespace autojs6::node_bridge::internal {

using namespace autojs6::node_bridge;

using NodeStart = int (*)(int, char**);
using NodeInitializeOncePerProcess =
        std::shared_ptr<node::InitializationResult> (*)(
                const std::vector<std::string>&,
                node::ProcessInitializationFlags::Flags
        );
using NodeTearDownOncePerProcess = void (*)();
using NodeArrayBufferAllocatorCreate = std::unique_ptr<node::ArrayBufferAllocator> (*)(bool);
using NodeMultiIsolatePlatformCreate =
        std::unique_ptr<node::MultiIsolatePlatform> (*)(
                int,
                v8::TracingController*,
                v8::PageAllocator*
        );
using NodeNewIsolateRaw =
        v8::Isolate* (*)(
                node::ArrayBufferAllocator*,
                uv_loop_s*,
                node::MultiIsolatePlatform*,
                const node::EmbedderSnapshotData*,
                const node::IsolateSettings&
        );
using NodeCreateIsolateDataRaw =
        node::IsolateData* (*)(
                v8::Isolate*,
                uv_loop_s*,
                node::MultiIsolatePlatform*,
                node::ArrayBufferAllocator*,
                const node::EmbedderSnapshotData*
        );
using NodeFreeIsolateData = void (*)(node::IsolateData*);
using NodeNewContext =
        v8::Local<v8::Context> (*)(v8::Isolate*, v8::Local<v8::ObjectTemplate>);
using NodeCreateEnvironmentRaw =
        node::Environment* (*)(
                node::IsolateData*,
                v8::Local<v8::Context>,
                const std::vector<std::string>&,
                const std::vector<std::string>&,
                node::EnvironmentFlags::Flags,
                node::ThreadId,
                std::unique_ptr<node::InspectorParentHandle>
        );
using NodeFreeEnvironment = void (*)(node::Environment*);
using NodeLoadEnvironmentSource =
        v8::MaybeLocal<v8::Value> (*)(
                node::Environment*,
                std::string_view,
                node::EmbedderPreloadCallback
        );
using NodeSpinEventLoop = v8::Maybe<int> (*)(node::Environment*);
using V8IsolateEnter = void (*)(v8::Isolate*);
using V8IsolateExit = void (*)(v8::Isolate*);
using V8HandleScopeConstructor = void (*)(v8::HandleScope*, v8::Isolate*);
using V8HandleScopeDestructor = void (*)(v8::HandleScope*);
using V8ContextEnter = void (*)(v8::Context*);
using V8ContextExit = void (*)(v8::Context*);
using V8ContextGlobal = v8::Local<v8::Object> (*)(v8::Context*);
using V8StringNewFromUtf8 =
        v8::MaybeLocal<v8::String> (*)(v8::Isolate*, const char*, v8::NewStringType, int);
using V8ObjectGet =
        v8::MaybeLocal<v8::Value> (*)(v8::Object*, v8::Local<v8::Context>, v8::Local<v8::Value>);
using V8ValueToString =
        v8::MaybeLocal<v8::String> (*)(const v8::Value*, v8::Local<v8::Context>);
#if V8_MAJOR_VERSION >= 14
// V8 14 removed String::WriteOptions; Utf8Value always replaces invalid UTF-8.
using V8StringUtf8ValueConstructor =
        void (*)(v8::String::Utf8Value*, v8::Isolate*, v8::Local<v8::Value>);
#else
using V8StringUtf8ValueConstructor =
        void (*)(v8::String::Utf8Value*, v8::Isolate*, v8::Local<v8::Value>, v8::String::WriteOptions);
#endif
using V8StringUtf8ValueDestructor = void (*)(v8::String::Utf8Value*);
using V8IsolateDispose = void (*)(v8::Isolate*);
using NodeMultiIsolatePlatformDisposeIsolate =
        void (*)(node::MultiIsolatePlatform*, v8::Isolate*);
using V8InitializePlatform = void (*)(v8::Platform*);
using V8Initialize = bool (*)(int);
using V8SetFlagsFromString = void (*)(const char*);
using UvLoopInit = int (*)(uv_loop_t*);
using UvLoopClose = int (*)(uv_loop_t*);
using UvRun = int (*)(uv_loop_t*, uv_run_mode);
using UvWalk = void (*)(uv_loop_t*, uv_walk_cb, void*);
using UvHandleGetType = uv_handle_type (*)(const uv_handle_t*);
using UvIsActive = int (*)(const uv_handle_t*);
using UvIsClosing = int (*)(const uv_handle_t*);
using UvClose = void (*)(uv_handle_t*, uv_close_cb);
using Clock = std::chrono::steady_clock;

struct SymbolRequirement {
    const char* description;
    const char* symbols[3];
};


struct SymbolLookup {
    bool found = false;
    std::string symbol;
    std::string error;
    void* address = nullptr;
};

struct HandleAttemptResult {
    std::string name;
    std::string flags;
    void* handle = nullptr;
    std::string error;
    long long durationMs = 0;
};

struct OutputMethods {
    jmethodID stdoutMethod = nullptr;
    jmethodID stderrMethod = nullptr;
    jmethodID stdinStateMethod = nullptr;
    jmethodID inspectorSignalMethod = nullptr;
};

struct UvHandleDiagnosticSample {
    std::string address;
    std::string type;
    bool active = false;
    bool closing = false;
};

struct UvDiagnosticsSummary {
    bool valid = false;
    int count = 0;
    int active = 0;
    int closing = 0;
};

struct UvDiagnosticsContext {
    UvHandleGetType handleGetType = nullptr;
    UvIsActive isActive = nullptr;
    UvIsClosing isClosing = nullptr;
    int count = 0;
    int active = 0;
    int closing = 0;
    std::vector<int> typeCounts;
    std::vector<UvHandleDiagnosticSample> samples;

    UvDiagnosticsContext(UvHandleGetType getType, UvIsActive activeFn, UvIsClosing closingFn)
            : handleGetType(getType),
              isActive(activeFn),
              isClosing(closingFn),
              typeCounts(static_cast<size_t>(UV_HANDLE_TYPE_MAX) + 1, 0) {}
};

struct UvCloseTarget {
    uv_handle_t* handle = nullptr;
    std::string address;
    std::string type;
    bool activeBefore = false;
    bool closingBefore = false;
};

struct UvCloseContext {
    UvHandleGetType handleGetType = nullptr;
    UvIsActive isActive = nullptr;
    UvIsClosing isClosing = nullptr;
    std::vector<UvCloseTarget> targets;
    int seen = 0;
    int skipped = 0;

    UvCloseContext(UvHandleGetType getType, UvIsActive activeFn, UvIsClosing closingFn)
            : handleGetType(getType),
              isActive(activeFn),
              isClosing(closingFn) {}
};

extern const char* const kLogTag;
extern const char* const kNodeLibraryName;
extern const char* const kNodeStartSymbol;
extern const char* const kInitializeOncePerProcessNode24Symbol;
extern const char* const kTearDownOncePerProcessSymbol;
extern const char* const kArrayBufferAllocatorCreateSymbol;
extern const char* const kMultiIsolatePlatformCreateSymbol;
extern const char* const kNewIsolateRawSymbol;
extern const char* const kCreateIsolateDataRawSymbol;
extern const char* const kFreeIsolateDataSymbol;
extern const char* const kNewContextSymbol;
extern const char* const kCreateEnvironmentRawSymbol;
extern const char* const kFreeEnvironmentSymbol;
extern const char* const kLoadEnvironmentSourceSymbol;
extern const char* const kSpinEventLoopSymbol;
extern const char* const kJsResultPropertyName;
extern const char* const kStdoutCaptureExpectedText;
extern const char* const kJsResultExpectedText;
extern const size_t kStdoutCaptureTextMax;
extern const char* const kV8IsolateEnterSymbol;
extern const char* const kV8IsolateExitSymbol;
extern const char* const kV8HandleScopeConstructorSymbol;
extern const char* const kV8HandleScopeDestructorSymbol;
extern const char* const kV8ContextEnterSymbol;
extern const char* const kV8SetFlagsFromStringSymbol;
extern const char* const kV8ContextExitSymbol;
extern const char* const kV8ContextGlobalSymbol;
extern const char* const kV8StringNewFromUtf8Symbol;
extern const char* const kV8ObjectGetSymbol;
extern const char* const kV8ValueToStringSymbol;
extern const char* const kV8StringUtf8ValueConstructorSymbol;
extern const char* const kV8StringUtf8ValueDestructorSymbol;
extern const char* const kV8IsolateDisposeSymbol;
extern const char* const kMultiIsolatePlatformDisposeIsolateSymbol;
extern const char* const kV8InitializePlatformSymbol;
extern const char* const kV8InitializeSymbol;
extern const char* const kUvLoopInitSymbol;
extern const char* const kUvLoopCloseSymbol;
extern const char* const kUvRunSymbol;
extern const char* const kUvWalkSymbol;
extern const char* const kUvHandleGetTypeSymbol;
extern const char* const kUvIsActiveSymbol;
extern const char* const kUvIsClosingSymbol;
extern const char* const kUvCloseSymbol;
extern const int kUvRunCleanupMaxIterations;
extern const SymbolRequirement kEmbedderSymbols[];
extern const size_t kEmbedderSymbolCount;

std::mutex& nodeStartMutex();
void throwJava(JNIEnv* env, const char* className, const std::string& message);
class JavaOutputSink {
public:
    JavaOutputSink(JNIEnv* env, jobject sink) {
        if (sink == nullptr) {
            return;
        }
        if (env->GetJavaVM(&vm_) != JNI_OK || vm_ == nullptr) {
            throwJava(env, "java/lang/IllegalStateException", "Failed to get JavaVM");
            return;
        }
        sink_ = env->NewGlobalRef(sink);
        jclass localClass = env->GetObjectClass(sink);
        if (localClass == nullptr) {
            return;
        }
        sinkClass_ = static_cast<jclass>(env->NewGlobalRef(localClass));
        env->DeleteLocalRef(localClass);
        methods_.stdoutMethod = env->GetMethodID(sinkClass_, "onStdout", "([B)V");
        methods_.stderrMethod = env->GetMethodID(sinkClass_, "onStderr", "([B)V");
        methods_.stdinStateMethod = env->GetMethodID(sinkClass_, "onStdinState", "([B)V");
        // Optional (3-Probe debug launch): a sink class without it simply drops the signal.
        methods_.inspectorSignalMethod = env->GetMethodID(sinkClass_, "onInspectorSignal", "([B)V");
        if (methods_.inspectorSignalMethod == nullptr && env->ExceptionCheck()) {
            env->ExceptionClear();
        }
        if (methods_.stdoutMethod == nullptr || methods_.stderrMethod == nullptr) {
            throwJava(env, "java/lang/NoSuchMethodError", "OutputSink must implement onStdout([B)V and onStderr([B)V");
        }
    }

    ~JavaOutputSink() = default;

    bool available() const {
        return vm_ != nullptr && sink_ != nullptr &&
                methods_.stdoutMethod != nullptr && methods_.stderrMethod != nullptr;
    }

    void emitStdout(const char* bytes, size_t length) const {
        emit(methods_.stdoutMethod, bytes, length);
    }

    void emitStderr(const char* bytes, size_t length) const {
        emit(methods_.stderrMethod, bytes, length);
    }

    void emitStdinState(bool ready) const {
        emit(methods_.stdinStateMethod, ready ? "true" : "false", ready ? 4 : 5);
    }

    // Synchronous on the calling (main JS) thread, so Java sees "waiting" before the bootstrap blocks.
    void emitInspectorSignal(const char* bytes, size_t length) const {
        emit(methods_.inspectorSignalMethod, bytes, length);
    }

    void release(JNIEnv* env) {
        if (sink_ != nullptr) {
            env->DeleteGlobalRef(sink_);
            sink_ = nullptr;
        }
        if (sinkClass_ != nullptr) {
            env->DeleteGlobalRef(sinkClass_);
            sinkClass_ = nullptr;
        }
    }

private:
    JavaVM* vm_ = nullptr;
    jobject sink_ = nullptr;
    jclass sinkClass_ = nullptr;
    OutputMethods methods_;

    void emit(jmethodID method, const char* bytes, size_t length) const {
        if (!available() || method == nullptr) {
            return;
        }

        JNIEnv* env = nullptr;
        bool detach = false;
        jint envResult = vm_->GetEnv(reinterpret_cast<void**>(&env), JNI_VERSION_1_6);
        if (envResult == JNI_EDETACHED) {
            if (vm_->AttachCurrentThread(&env, nullptr) != JNI_OK) {
                return;
            }
            detach = true;
        } else if (envResult != JNI_OK || env == nullptr) {
            return;
        }

        jbyteArray payload = env->NewByteArray(static_cast<jsize>(length));
        if (payload != nullptr) {
            env->SetByteArrayRegion(
                    payload,
                    0,
                    static_cast<jsize>(length),
                    reinterpret_cast<const jbyte*>(bytes)
            );
            env->CallVoidMethod(sink_, method, payload);
            env->DeleteLocalRef(payload);
        }
        if (env->ExceptionCheck()) {
            env->ExceptionDescribe();
            env->ExceptionClear();
        }

        if (detach) {
            vm_->DetachCurrentThread();
        }
    }
};

// Process-wide streaming sink consulted by CapturingPipeReader so an
// in-flight execution can forward output chunks to Java while the script is
// still running. Single-active execution (NodeRuntimeExecutionGate) keeps the
// set → run → clear window free of cross-execution races.
std::shared_ptr<JavaOutputSink> currentOutputStreamSink();
void setCurrentOutputStreamSink(std::shared_ptr<JavaOutputSink> sink);
void installNodeCliPreparation(v8::Isolate* isolate, v8::Local<v8::Context> context);

// Cooperative cancellation (M2.2): the service opens a stop scope tagged with
// the execution id before dispatching natively; the lifecycle publishes the
// active node::Environment while LoadEnvironment/SpinEventLoop run; a cancel
// Binder call invokes node::Stop(env) (documented thread-safe) from the
// binder thread so the event loop drains without killing the process. A stop
// arriving inside the scope but before the environment exists is recorded as
// pending and dispatched at registration time; cancels whose tag does not
// match the open scope are rejected so a stale request can never stop the
// next script. registerActiveScriptEnvironment returns false when the
// registration immediately dispatched a pending stop.
void beginActiveScriptStopScope(const char* executionTag);
std::string currentScriptExecutionTag();
void endActiveScriptStopScope();
bool registerActiveScriptEnvironment(void* libnodeHandle, node::Environment* environment);
void clearActiveScriptEnvironment();
bool requestActiveScriptStop(const char* executionTag);

class PipeReader {
public:
    using EmitFunction = void (JavaOutputSink::*)(const char*, size_t) const;

    PipeReader(int readFd, std::shared_ptr<JavaOutputSink> sink, EmitFunction emitFunction)
            : readFd_(readFd), sink_(std::move(sink)), emitFunction_(emitFunction) {
    }

    void start() {
        thread_ = std::thread([this] { readLoop(); });
    }

    void join() {
        if (thread_.joinable()) {
            thread_.join();
        }
    }

private:
    int readFd_ = -1;
    std::shared_ptr<JavaOutputSink> sink_;
    EmitFunction emitFunction_;
    std::thread thread_;
    std::string pending_;

    void readLoop() {
        char buffer[4096];
        while (true) {
            ssize_t count = read(readFd_, buffer, sizeof(buffer));
            if (count > 0) {
                append(buffer, static_cast<size_t>(count));
                continue;
            }
            break;
        }
        flushPending();
        if (readFd_ >= 0) {
            close(readFd_);
            readFd_ = -1;
        }
    }

    void append(const char* bytes, size_t length) {
        pending_.append(bytes, length);
        size_t start = 0;
        while (true) {
            size_t newline = pending_.find('\n', start);
            if (newline == std::string::npos) {
                if (start > 0) {
                    pending_.erase(0, start);
                }
                return;
            }
            emitLine(start, newline);
            start = newline + 1;
        }
    }

    void flushPending() {
        if (!pending_.empty()) {
            emitLine(0, pending_.size());
            pending_.clear();
        }
    }

    void emitLine(size_t begin, size_t end) {
        if (end > begin && pending_[end - 1] == '\r') {
            --end;
        }
        (sink_.get()->*emitFunction_)(pending_.data() + begin, end - begin);
    }
};

class ScopedOutputRedirection {
public:
    bool start(JNIEnv* env, jobject outputSink) {
        if (outputSink == nullptr) {
            return true;
        }

        sink_ = std::make_shared<JavaOutputSink>(env, outputSink);
        if (env->ExceptionCheck()) {
            return false;
        }
        if (!sink_->available()) {
            return true;
        }

        if (!redirectFd(env, STDOUT_FILENO, stdoutPipe_, savedStdout_, true)) {
            return false;
        }
        if (!redirectFd(env, STDERR_FILENO, stderrPipe_, savedStderr_, false)) {
            restore();
            return false;
        }

        stdoutReader_ = std::make_unique<PipeReader>(
                stdoutPipe_[0],
                sink_,
                &JavaOutputSink::emitStdout
        );
        stderrReader_ = std::make_unique<PipeReader>(
                stderrPipe_[0],
                sink_,
                &JavaOutputSink::emitStderr
        );
        stdoutPipe_[0] = -1;
        stderrPipe_[0] = -1;

        stdoutReader_->start();
        stderrReader_->start();
        active_ = true;
        return true;
    }

    void stop(JNIEnv* env) {
        restore();
        joinReaders();
        if (sink_ != nullptr) {
            sink_->release(env);
            sink_.reset();
        }
    }

    ~ScopedOutputRedirection() {
        restore();
        joinReaders();
    }

private:
    bool active_ = false;
    int savedStdout_ = -1;
    int savedStderr_ = -1;
    int stdoutPipe_[2] = {-1, -1};
    int stderrPipe_[2] = {-1, -1};
    std::shared_ptr<JavaOutputSink> sink_;
    std::unique_ptr<PipeReader> stdoutReader_;
    std::unique_ptr<PipeReader> stderrReader_;

    bool redirectFd(JNIEnv* env, int targetFd, int pipeFds[2], int& savedFd, bool stdoutStream) {
        savedFd = dup(targetFd);
        if (savedFd < 0) {
            throwErrno(env, "dup");
            return false;
        }
        if (pipe(pipeFds) != 0) {
            throwErrno(env, "pipe");
            return false;
        }
        if (dup2(pipeFds[1], targetFd) < 0) {
            throwErrno(env, "dup2");
            return false;
        }
        close(pipeFds[1]);
        pipeFds[1] = -1;

        if (stdoutStream) {
            setvbuf(stdout, nullptr, _IONBF, 0);
        } else {
            setvbuf(stderr, nullptr, _IONBF, 0);
        }
        return true;
    }

    void restore() {
        fflush(stdout);
        fflush(stderr);
        if (savedStdout_ >= 0) {
            dup2(savedStdout_, STDOUT_FILENO);
            close(savedStdout_);
            savedStdout_ = -1;
        }
        if (savedStderr_ >= 0) {
            dup2(savedStderr_, STDERR_FILENO);
            close(savedStderr_);
            savedStderr_ = -1;
        }
        closeOpenPipeFds();
        active_ = false;
    }

    void joinReaders() {
        if (stdoutReader_ != nullptr) {
            stdoutReader_->join();
            stdoutReader_.reset();
        }
        if (stderrReader_ != nullptr) {
            stderrReader_->join();
            stderrReader_.reset();
        }
    }

    void closeOpenPipeFds() {
        closeIfOpen(stdoutPipe_[0]);
        closeIfOpen(stdoutPipe_[1]);
        closeIfOpen(stderrPipe_[0]);
        closeIfOpen(stderrPipe_[1]);
    }

    static void closeIfOpen(int& fd) {
        if (fd >= 0) {
            close(fd);
            fd = -1;
        }
    }

    static void throwErrno(JNIEnv* env, const char* operation) {
        throwJava(
                env,
                "java/lang/IllegalStateException",
                std::string("Failed to redirect Node.js output during ") + operation + ": " +
                        std::strerror(errno)
        );
    }
};

class CapturingPipeReader {
public:
    CapturingPipeReader(int readFd, bool stderrStream)
            : readFd_(readFd), stderrStream_(stderrStream) {
    }

    void start() {
        thread_ = std::thread([this] { readLoop(); });
    }

    void join() {
        if (thread_.joinable()) {
            thread_.join();
        }
    }

    long long totalBytes() const {
        return static_cast<long long>(totalBytes_);
    }

    const std::string& text() const {
        return text_;
    }

    bool truncated() const {
        return truncated_;
    }

private:
    int readFd_ = -1;
    bool stderrStream_ = false;
    std::thread thread_;
    std::string text_;
    size_t totalBytes_ = 0;
    bool truncated_ = false;

    void readLoop() {
        // Resolve the sink once per read loop: the gate guarantees the sink
        // installed before the native call stays the right one for the whole
        // execution, and re-reading per chunk would race clearing on failure.
        std::shared_ptr<JavaOutputSink> sink = currentOutputStreamSink();
        char buffer[4096];
        while (true) {
            ssize_t count = read(readFd_, buffer, sizeof(buffer));
            if (count > 0) {
                if (sink != nullptr) {
                    if (stderrStream_) {
                        sink->emitStderr(buffer, static_cast<size_t>(count));
                    } else {
                        sink->emitStdout(buffer, static_cast<size_t>(count));
                    }
                }
                append(buffer, static_cast<size_t>(count));
                continue;
            }
            break;
        }
        if (readFd_ >= 0) {
            close(readFd_);
            readFd_ = -1;
        }
    }

    void append(const char* bytes, size_t length) {
        totalBytes_ += length;
        if (text_.size() >= kStdoutCaptureTextMax) {
            truncated_ = truncated_ || length > 0;
            return;
        }
        const size_t available = kStdoutCaptureTextMax - text_.size();
        const size_t copied = length < available ? length : available;
        text_.append(bytes, copied);
        truncated_ = truncated_ || copied < length;
    }
};

class ScopedFdOutputCapture {
public:
    bool start(std::string& error) {
        if (!redirectFd(STDOUT_FILENO, stdoutPipe_, savedStdout_, true, error)) {
            restore();
            return false;
        }
        if (!redirectFd(STDERR_FILENO, stderrPipe_, savedStderr_, false, error)) {
            restore();
            return false;
        }

        stdoutReader_ = std::make_unique<CapturingPipeReader>(stdoutPipe_[0], false);
        stderrReader_ = std::make_unique<CapturingPipeReader>(stderrPipe_[0], true);
        stdoutPipe_[0] = -1;
        stderrPipe_[0] = -1;
        stdoutReader_->start();
        stderrReader_->start();
        active_ = true;
        return true;
    }

    void stop() {
        restore();
        joinReaders();
    }

    ~ScopedFdOutputCapture() {
        stop();
    }

    long long stdoutBytes() const {
        return stdoutReader_ == nullptr ? 0 : stdoutReader_->totalBytes();
    }

    long long stderrBytes() const {
        return stderrReader_ == nullptr ? 0 : stderrReader_->totalBytes();
    }

    const std::string& stdoutText() const {
        static const std::string empty;
        return stdoutReader_ == nullptr ? empty : stdoutReader_->text();
    }

    const std::string& stderrText() const {
        static const std::string empty;
        return stderrReader_ == nullptr ? empty : stderrReader_->text();
    }

    bool stdoutTruncated() const {
        return stdoutReader_ != nullptr && stdoutReader_->truncated();
    }

    bool stderrTruncated() const {
        return stderrReader_ != nullptr && stderrReader_->truncated();
    }

private:
    bool active_ = false;
    int savedStdout_ = -1;
    int savedStderr_ = -1;
    int stdoutPipe_[2] = {-1, -1};
    int stderrPipe_[2] = {-1, -1};
    std::unique_ptr<CapturingPipeReader> stdoutReader_;
    std::unique_ptr<CapturingPipeReader> stderrReader_;

    bool redirectFd(int targetFd, int pipeFds[2], int& savedFd, bool stdoutStream, std::string& error) {
        savedFd = dup(targetFd);
        if (savedFd < 0) {
            error = std::string("dup failed: ") + std::strerror(errno);
            return false;
        }
        if (pipe(pipeFds) != 0) {
            error = std::string("pipe failed: ") + std::strerror(errno);
            return false;
        }
        if (dup2(pipeFds[1], targetFd) < 0) {
            error = std::string("dup2 failed: ") + std::strerror(errno);
            return false;
        }
        close(pipeFds[1]);
        pipeFds[1] = -1;

        if (stdoutStream) {
            setvbuf(stdout, nullptr, _IONBF, 0);
        } else {
            setvbuf(stderr, nullptr, _IONBF, 0);
        }
        return true;
    }

    void restore() {
        fflush(stdout);
        fflush(stderr);
        if (savedStdout_ >= 0) {
            dup2(savedStdout_, STDOUT_FILENO);
            close(savedStdout_);
            savedStdout_ = -1;
        }
        if (savedStderr_ >= 0) {
            dup2(savedStderr_, STDERR_FILENO);
            close(savedStderr_);
            savedStderr_ = -1;
        }
        closeOpenPipeFds();
        active_ = false;
    }

    void joinReaders() {
        if (stdoutReader_ != nullptr) {
            stdoutReader_->join();
        }
        if (stderrReader_ != nullptr) {
            stderrReader_->join();
        }
    }

    void closeOpenPipeFds() {
        closeIfOpen(stdoutPipe_[0]);
        closeIfOpen(stdoutPipe_[1]);
        closeIfOpen(stderrPipe_[0]);
        closeIfOpen(stderrPipe_[1]);
    }

    static void closeIfOpen(int& fd) {
        if (fd >= 0) {
            close(fd);
            fd = -1;
        }
    }
};

class ScopedWorkingDirectory {
public:
    bool enter(JNIEnv* env, const std::string& workingDirectory) {
        std::string error;
        if (enter(workingDirectory, &error)) {
            return true;
        }
        throwJava(
                env,
                "java/lang/IllegalStateException",
                error
        );
        return false;
    }

    bool enter(const std::string& workingDirectory, std::string* error) {
        if (workingDirectory.empty()) {
            return true;
        }

        char* current = getcwd(nullptr, 0);
        if (current != nullptr) {
            previous_ = current;
            std::free(current);
        }

        if (chdir(workingDirectory.c_str()) != 0) {
            if (error != nullptr) {
                *error = "Failed to change working directory to " + workingDirectory + ": " +
                        std::strerror(errno);
            }
            return false;
        }
        changed_ = true;
        return true;
    }

    ~ScopedWorkingDirectory() {
        if (changed_ && !previous_.empty()) {
            if (chdir(previous_.c_str()) != 0) {
                __android_log_print(
                        ANDROID_LOG_WARN,
                        kLogTag,
                        "Failed to restore working directory to %s: %s",
                        previous_.c_str(),
                        std::strerror(errno)
                );
            }
        }
    }

private:
    bool changed_ = false;
    std::string previous_;
};

struct EmbeddedScriptExecutionRequest {
    std::string source;
    std::string sourceName;
    std::string workingDirectory;
    std::string sandboxRoot;
    std::vector<std::pair<std::string, std::string>> moduleSources;
    std::vector<std::pair<std::string, std::string>> runtimeModuleSources;
    std::vector<std::pair<std::string, std::string>> env;
    std::vector<std::string> typeScriptPrecompiledSourceNames;
    bool typeScriptPrecompiledSnapshot = false;
    bool esmEnabled = false;
    bool dynamicImportEnabled = false;
    bool rawNodeNetworkModulesEnabled = false;
    bool inspectorEnabled = false;
    bool workerThreadsEnabled = false;
    bool childProcessEnabled = false;
    bool javaInteropEnabled = false;
    // Roadmap M12.5: JS heap cap for this execution in MB (V8 old generation); 0 keeps Node's default.
    int maxOldGenerationSizeMb = 0;
};

struct EmbeddedProcessRuntimeExecution {
    void* libnodeHandle = nullptr;
    node::MultiIsolatePlatform* platform = nullptr;
    uint64_t generation = 0;
    uint64_t executionSequence = 0;
    bool reused = false;
};

std::recursive_mutex& embeddedProcessRuntimeExecutionMutex();
bool embeddedProcessRuntimePersistentEnabled();
bool embeddedProcessRuntimeOwnsGlobalState();
bool setEmbeddedProcessRuntimePersistentEnabled(
        bool enabled,
        std::vector<std::string>& payload
);
bool ensureEmbeddedProcessRuntime(std::vector<std::string>& payload);
bool beginEmbeddedProcessRuntimeExecution(
        std::vector<std::string>& payload,
        EmbeddedProcessRuntimeExecution& execution
);
void finishEmbeddedProcessRuntimeExecution(
        std::vector<std::string>& payload,
        const EmbeddedProcessRuntimeExecution& execution,
        bool teardownClean,
        const std::string& poisonReason
);
bool beginEmbeddedProcessRuntimeOneShotLifecycle(
        std::vector<std::string>& payload,
        const char* origin
);
void appendEmbeddedProcessRuntimeDiagnostics(std::vector<std::string>& payload);
bool shutdownEmbeddedProcessRuntime(std::vector<std::string>& payload);

std::vector<std::string> runEmbeddedScriptExecution(
        const EmbeddedScriptExecutionRequest& request,
        const char* runtimeAdapterPath = nullptr,
        const char* runtimeAdapterMode = nullptr
);
void runEmbeddedScriptNodeLifecycle(
        std::vector<std::string>& payload,
        void* handle,
        const std::string* sourceOverride,
        const char* sourceLabelOverride,
        const char* workingDirectoryOverride,
        bool inspectorEnabled,
        int maxOldGenerationSizeMb,
        bool fullUvDiagnostics,
        node::MultiIsolatePlatform* processRuntimePlatform,
        bool processRuntimePersistent,
        bool* processRuntimeTeardownClean
);

void throwJava(JNIEnv* env, const char* className, const std::string& message);
std::string extractBetween(const std::string& value, const char* prefix, const char* suffix);
bool isAbiMismatch(const std::string& error);
bool isLibcxxRuntimeSymbol(const std::string& symbol);
std::string classifyDlopenFailure(const char* libraryName, const std::string& error);
std::string buildDlopenFailureMessage(const char* libraryName, const char* rawError);
std::string toStdString(JNIEnv* env, jstring value);
void putPayloadRaw(std::vector<std::string>& payload, const std::string& key, const std::string& value);
std::string hexEncodeBytes(const std::string& value);
std::string jsonStringLiteral(const std::string& value);
std::string sanitizeSourceUrl(const std::string& value);
std::string buildEmbeddedModuleSourcesLiteral(const std::vector<std::pair<std::string, std::string>>& moduleSources);
std::string buildEmbeddedStringSetLiteral(const std::vector<std::string>& values);
std::string buildEmbeddedScriptExecutionSource(
        const std::string& source,
        const std::string& sourceName,
        const std::string& workingDirectory,
        const std::string& sandboxRoot,
        const std::vector<std::pair<std::string, std::string>>& moduleSources,
        const std::vector<std::pair<std::string, std::string>>& runtimeModuleSources,
        const std::vector<std::pair<std::string, std::string>>& env,
        bool typeScriptPrecompiledSnapshot,
        const std::vector<std::string>& typeScriptPrecompiledSourceNames,
        bool esmEnabled,
        bool dynamicImportEnabled,
        bool rawNodeNetworkModulesEnabled,
        bool inspectorEnabled,
        bool workerThreadsEnabled,
        bool childProcessEnabled,
        bool javaInteropEnabled);
void putEmbeddedScriptExecutionFields(std::vector<std::string>& payload, const std::string& text);
std::vector<std::string> toStringVector(JNIEnv* env, jobjectArray values, const char* label = "array");
std::vector<std::string> toStringVectorOrEmpty(JNIEnv* env, jobjectArray values, const char* label = "array");
NodeStart resolveNodeStart(JNIEnv* env);
SymbolLookup lookupSymbol(void* handle, const char* symbol);
SymbolLookup lookupAnySymbol(void* handle, const SymbolRequirement& requirement);
bool hasAnySymbol(void* handle, const SymbolRequirement& requirement);
long long elapsedMs(Clock::time_point start, Clock::time_point end = Clock::now());
std::string joinStrings(const std::vector<std::string>& values, const char* separator);
jobjectArray toJavaStringArray(JNIEnv* env, const std::vector<std::string>& values);
void putCommonEmbeddedProbePayload(
        std::vector<std::string>& payload,
        int probeLevel,
        Clock::time_point startedAt
);
HandleAttemptResult probeLibnodeDlopenAttempt(
        std::vector<std::string>& payload,
        const char* attemptName,
        int flags,
        const char* flagsText
);
HandleAttemptResult unavailableLibnodeDlopenAttempt(
        std::vector<std::string>& payload,
        const char* attemptName,
        const char* flagsText,
        const char* reason
);
void* probeLoadedLibnodeHandle(std::vector<std::string>& payload);
std::vector<std::string> splitPipeFields(const std::string& text);
bool readJsResultGlobal(
        v8::Isolate* isolate,
        v8::Local<v8::Context> context,
        V8ContextGlobal contextGlobal,
        V8StringNewFromUtf8 stringNewFromUtf8,
        V8ObjectGet objectGet,
        V8ValueToString valueToString,
        V8StringUtf8ValueConstructor utf8ValueConstructor,
        V8StringUtf8ValueDestructor utf8ValueDestructor,
        std::string& resultText,
        std::string& error
);
const char* uvHandleTypeNameForPayload(uv_handle_type type);
std::string pointerToHex(const void* pointer);
void collectUvHandleDiagnostic(uv_handle_t* handle, void* arg);
void collectUvCloseTarget(uv_handle_t* handle, void* arg);
void noopUvCloseCallback(uv_handle_t* /* handle */);
UvDiagnosticsSummary appendUvDiagnosticsPayload(
        std::vector<std::string>& payload,
        const std::string& phase,
        uv_loop_t* eventLoop,
        UvWalk uvWalk,
        UvHandleGetType uvHandleGetType,
        UvIsActive uvIsActive,
        UvIsClosing uvIsClosing
);
void appendUvClosePayload(
        std::vector<std::string>& payload,
        uv_loop_t* eventLoop,
        UvWalk uvWalk,
        UvClose uvClose,
        UvHandleGetType uvHandleGetType,
        UvIsActive uvIsActive,
        UvIsClosing uvIsClosing
);
bool appendUvRunCleanupPayload(
        std::vector<std::string>& payload,
        uv_loop_t* eventLoop,
        UvRun uvRun,
        UvWalk uvWalk,
        UvHandleGetType uvHandleGetType,
        UvIsActive uvIsActive,
        UvIsClosing uvIsClosing,
        bool collectDiagnostics = true
);
int v8BuildConfiguration();
std::string uvLoopResultDetail(const char* operation, int result);
}  // namespace autojs6::node_bridge::internal
