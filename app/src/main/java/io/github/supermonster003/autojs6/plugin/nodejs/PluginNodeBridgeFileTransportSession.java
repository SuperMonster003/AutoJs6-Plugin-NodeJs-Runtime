package io.github.supermonster003.autojs6.plugin.nodejs;

import android.content.Context;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.os.RemoteException;
import android.util.Log;

import org.autojs.autojs.engine.NativeNodeEmbeddedRuntimeBridge;
import org.autojs.plugin.nodejs.api.INodeJsHostCapabilityBroker;
import org.autojs.plugin.nodejs.api.INodeJsHostCapabilityCallback;
import org.autojs.plugin.nodejs.api.NodeJsRuntimeContract;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

final class PluginNodeBridgeFileTransportSession implements NativeNodeEmbeddedRuntimeBridge.BridgeSink {

    static final String RUNTIME_MODULE_NAME = "autojs6:bridge-live-config";
    static final String BRIDGE_LIMITS_RUNTIME_MODULE_NAME = "autojs6:bridge-limits";

    private static final String TAG = "NodeJsRuntimePlugin";
    private static final String BRIDGE_PROCESS_DEAD = "ERR_AUTOJS6_BRIDGE_PROCESS_DEAD";
    private static final String BRIDGE_PROVIDER_FAILED = "ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED";
    private static final String BRIDGE_RESOURCE_LIMIT = "ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT";
    private static final String BRIDGE_INVALID_REQUEST = "ERR_AUTOJS6_BRIDGE_INVALID_REQUEST";
    private static final int DEFAULT_MAX_PENDING_BRIDGE_CALLS = 32;
    private static final int HARD_MAX_PENDING_BRIDGE_CALLS = 128;
    private static final long POLL_INTERVAL_MS = 10L;
    private static final long STOP_JOIN_MS = 1000L;
    private static final int DRAIN_ITERATIONS = 20;
    /** Bodies and messages above this size leave the JSON and travel as a descriptor (M20.2 batch 14). */
    static final long UPLOAD_INLINE_MAX_BYTES = 262_144L;
    /** The host's argument file channel offer is a small JSON object (3-Paper PDF Q320 (c)). */
    static final int MAX_ARGS_UPLOAD_OFFER_CHARS = 16 * 1024;
    /**
     * The pid of the process that owns a session directory; a later session removes directories whose process is gone
     * (3-Paper PDF Q320 (c): the argument files of a killed runtime).
     */
    static final String OWNER_FILE_NAME = ".owner";
    /** Session directories without an owner file (written by earlier versions) are removed once this old. */
    static final long UNOWNED_STALE_MILLIS = 60L * 60L * 1000L;

    private final File root;
    private final String executionId;
    private final File requestDir;
    private final File responseDir;
    private final File uploadDir;
    private final INodeJsHostCapabilityBroker hostBroker;
    private final int maxPendingBridgeCalls;
    private final AtomicBoolean running = new AtomicBoolean(false);
    private final AtomicBoolean stopped = new AtomicBoolean(false);
    private final AtomicInteger requestCount = new AtomicInteger(0);
    private final AtomicInteger completed = new AtomicInteger(0);
    private final AtomicInteger failed = new AtomicInteger(0);
    private final AtomicInteger pending = new AtomicInteger(0);
    private final AtomicInteger resourceLimited = new AtomicInteger(0);
    private final AtomicInteger eventCount = new AtomicInteger(0);
    private final AtomicInteger uploadCount = new AtomicInteger(0);
    private final AtomicInteger pollCount = new AtomicInteger(0);
    private final AtomicLong lastPollAtEpochMs = new AtomicLong(0L);
    private final AtomicLong lastRequestAtEpochMs = new AtomicLong(0L);
    private final AtomicLong lastResponseAtEpochMs = new AtomicLong(0L);
    private final long startedAtEpochMs = System.currentTimeMillis();
    private final BridgeSessionHistory history = new BridgeSessionHistory();
    private final Thread thread;
    private volatile String transport;
    private boolean nativeInstalled;
    private volatile boolean uploadTransportEnabled;
    private volatile String argsUploadJson;
    private volatile String javaInteropPolicyJson;

    PluginNodeBridgeFileTransportSession(
            File cacheDir,
            String executionId,
            INodeJsHostCapabilityBroker hostBroker,
            int maxPendingBridgeCalls
    ) {
        this(cacheDir, executionId, hostBroker, maxPendingBridgeCalls, "file");
    }

    PluginNodeBridgeFileTransportSession(
            File cacheDir, String executionId, INodeJsHostCapabilityBroker hostBroker,
            int maxPendingBridgeCalls, String transport
    ) {
        this.transport = transport;
        this.executionId = executionId;
        this.root = new File(
                new File(cacheDir, "nodejs-bridge-live"),
                safeFileName(nonBlank(executionId, "execution-" + System.nanoTime()))
        );
        this.requestDir = new File(root, "requests");
        this.responseDir = new File(root, "responses");
        this.uploadDir = new File(root, "uploads");
        this.hostBroker = hostBroker;
        this.maxPendingBridgeCalls = clamp(
                maxPendingBridgeCalls,
                1,
                HARD_MAX_PENDING_BRIDGE_CALLS
        );
        this.thread = new Thread(this::loop);
        this.thread.setName("AutoJs6PluginNodeBridgeFileTransport-" + root.getName());
        this.thread.setDaemon(true);
    }

    static int maxPendingBridgeCallsFromRuntimeModule(Map<String, String> runtimeModuleSources) {
        String limitsJson = runtimeModuleSources == null ? null : runtimeModuleSources.get(BRIDGE_LIMITS_RUNTIME_MODULE_NAME);
        if (limitsJson == null || limitsJson.trim().isEmpty()) {
            return DEFAULT_MAX_PENDING_BRIDGE_CALLS;
        }
        try {
            return clamp(
                    new JSONObject(limitsJson).optInt("maxPendingBridgeCalls", DEFAULT_MAX_PENDING_BRIDGE_CALLS),
                    1,
                    HARD_MAX_PENDING_BRIDGE_CALLS
            );
        } catch (Throwable ignored) {
            return DEFAULT_MAX_PENDING_BRIDGE_CALLS;
        }
    }

    static String transportFromRuntimeModule(Map<String, String> sources) {
        try {
            String json = sources.get(RUNTIME_MODULE_NAME);
            if (json != null && "file".equals(new JSONObject(json).optString("transport"))) return "file";
        } catch (Exception ignored) { }
        return "jni";
    }

    /**
     * M20.2 batch 14: only hosts that advertise the descriptor request transport get the
     * upload directory; older hosts keep receiving inline base64 bodies and messages.
     */
    void adoptHostBrokerInfo(Bundle hostBrokerInfo) {
        uploadTransportEnabled = hostBrokerInfo != null
                && NodeJsRuntimeContract.BRIDGE_REQUEST_BINARY_TRANSPORT_PFD.equals(
                        hostBrokerInfo.getString(NodeJsRuntimeContract.KEY_BRIDGE_REQUEST_BINARY_TRANSPORT));
        // 3-Paper PDF Q320 (c): arguments above an operation's inline ceiling ride on the same upload directory, for the
        // operations the host lists. Hosts without the channel publish nothing and calls stay inline.
        argsUploadJson = uploadTransportEnabled
                ? argsUploadOffer(hostBrokerInfo.getString(NodeJsRuntimeContract.KEY_BRIDGE_ARGS_UPLOAD_JSON))
                : null;
        // M20.2 batch 15: the host publishes its Java interop allowlist; the runtime shows it as java.policy.
        javaInteropPolicyJson = hostBrokerInfo == null
                ? null
                : hostBrokerInfo.getString(NodeJsRuntimeContract.KEY_JAVA_INTEROP_POLICY_JSON);
    }

    String configJson() {
        try {
            JSONObject config = new JSONObject()
                    .put("enabled", true)
                    .put("version", 1)
                    .put("transport", transport)
                    .put("requestDir", requestDir.getAbsolutePath())
                    .put("responseDir", responseDir.getAbsolutePath())
                    .put("pollIntervalMs", POLL_INTERVAL_MS);
            if (uploadTransportEnabled) {
                config.put("uploadDir", uploadDir.getAbsolutePath())
                        .put("uploadInlineMaxBytes", UPLOAD_INLINE_MAX_BYTES);
                if (argsUploadJson != null) {
                    config.put("argsUpload", new JSONObject(argsUploadJson));
                }
            }
            if (javaInteropPolicyJson != null && !javaInteropPolicyJson.isEmpty()) {
                try {
                    config.put("javaInteropPolicy", new JSONObject(javaInteropPolicyJson));
                } catch (JSONException ignored) {
                    // A host that publishes an unreadable table is treated as publishing none.
                }
            }
            return config.toString();
        } catch (Throwable ignored) {
            return "{\"enabled\":false}";
        }
    }

    void start(Context context) {
        markOwnerAndPruneStaleSessions();
        if (uploadTransportEnabled) {
            deleteRecursively(uploadDir);
            uploadDir.mkdirs();
        }
        if ("jni".equals(transport)) {
            try {
                NativeNodeEmbeddedRuntimeBridge.setBridgeSink(context, this, maxPendingBridgeCalls);
                nativeInstalled = true;
                return;
            } catch (LinkageError | RuntimeException error) {
                Log.w(TAG, "JNI bridge unavailable; using file transport.", error);
            }
        }
        useFileTransport();
    }

    void start() {
        markOwnerAndPruneStaleSessions();
        useFileTransport();
    }

    /**
     * 3-Paper PDF Q320 (c): the host's offer of the argument file channel, kept only when it has the expected shape
     * ({@code {"version":1,"operations":{...}}}); null otherwise, which keeps every call inline.
     */
    static String argsUploadOffer(String json) {
        if (json == null || json.isEmpty() || json.length() > MAX_ARGS_UPLOAD_OFFER_CHARS) {
            return null;
        }
        try {
            JSONObject offer = new JSONObject(json);
            if (offer.optInt("version", -1) != NodeJsRuntimeContract.BRIDGE_ARGS_UPLOAD_VERSION
                    || offer.optJSONObject("operations") == null) {
                return null;
            }
            return offer.toString();
        } catch (JSONException ignored) {
            return null;
        }
    }

    /**
     * Records this process as the owner of the session directory and removes the directories of runtime processes that are
     * gone (a killed slot leaves its request, response and upload files behind). Several runtime processes share the cache
     * directory, so only directories whose owner process no longer runs this package are removed.
     */
    private void markOwnerAndPruneStaleSessions() {
        try {
            pruneStaleSessions(root.getParentFile(), root, ownPackageName(), System.currentTimeMillis());
            root.mkdirs();
            writeText(new File(root, OWNER_FILE_NAME), Integer.toString(android.os.Process.myPid()));
        } catch (Throwable error) {
            Log.w(TAG, "Live bridge session directories could not be checked.", error);
        }
    }

    /** Removes the session directories under {@code parent} other than {@code current} whose owner process is gone. */
    static int pruneStaleSessions(File parent, File current, String ownPackage, long now) {
        if (parent == null || ownPackage == null || ownPackage.isEmpty()) {
            return 0;
        }
        File[] children = parent.listFiles(File::isDirectory);
        if (children == null) {
            return 0;
        }
        int removed = 0;
        for (File child : children) {
            if (child.equals(current)) {
                continue;
            }
            File owner = new File(child, OWNER_FILE_NAME);
            boolean stale;
            if (owner.isFile()) {
                String pid;
                try {
                    pid = readText(owner).trim();
                } catch (IOException ignored) {
                    pid = "";
                }
                stale = !processRunsPackage(pid, ownPackage);
            } else {
                stale = now - child.lastModified() > UNOWNED_STALE_MILLIS;
            }
            if (stale) {
                deleteRecursively(child);
                removed++;
            }
        }
        return removed;
    }

    /** Whether process {@code pid} is a process of {@code ownPackage} ({@code /proc/<pid>/cmdline} is the process name). */
    static boolean processRunsPackage(String pid, String ownPackage) {
        if (pid == null || !pid.matches("[0-9]{1,10}")) {
            return false;
        }
        String name = processName("/proc/" + pid + "/cmdline");
        return name != null && (name.equals(ownPackage) || name.startsWith(ownPackage + ":"));
    }

    /** The package part of this process's name, or null where {@code /proc} is not readable. */
    private static String ownPackageName() {
        String name = processName("/proc/self/cmdline");
        if (name == null || name.isEmpty()) {
            return null;
        }
        int colon = name.indexOf(':');
        return colon > 0 ? name.substring(0, colon) : name;
    }

    private static String processName(String cmdlinePath) {
        // /proc files report a length of 0, so read up to the end instead of by length.
        try (FileInputStream input = new FileInputStream(cmdlinePath)) {
            byte[] buffer = new byte[256];
            int length = 0;
            int read;
            while (length < buffer.length && (read = input.read(buffer, length, buffer.length - length)) > 0) {
                length += read;
            }
            int end = 0;
            while (end < length && buffer[end] != 0) {
                end++;
            }
            return new String(buffer, 0, end, StandardCharsets.UTF_8);
        } catch (IOException | RuntimeException ignored) {
            return null;
        }
    }

    @Override
    public synchronized void useFileTransport() {
        if (!stopped.get() && running.compareAndSet(false, true)) {
            transport = "file";
            // Upload files of calls in flight must survive a mid-session JNI fallback.
            deleteRecursively(requestDir);
            deleteRecursively(responseDir);
            requestDir.mkdirs();
            responseDir.mkdirs();
            if (uploadTransportEnabled) {
                uploadDir.mkdirs();
            }
            thread.start();
        }
    }

    @Override
    public boolean post(long channelId, byte[] requestJson) {
        if (stopped.get()) return false;
        String requestText = new String(requestJson, StandardCharsets.UTF_8);
        BridgeRequestIdentity identity = bridgeRequestIdentity(requestText, "invalid");
        dispatchRequest(requestText, identity, new ResponseDelivery() {
            @Override public void deliver(String response) {
                recordResponse(response);
                if (!stopped.get()) {
                    NativeNodeEmbeddedRuntimeBridge.receiveBridgeResponse(channelId,
                            identity.id.getBytes(StandardCharsets.UTF_8), response.getBytes(StandardCharsets.UTF_8));
                }
            }

            @Override public void event(String eventJson) {
                if (!stopped.get()) {
                    eventCount.incrementAndGet();
                    NativeNodeEmbeddedRuntimeBridge.receiveBridgeEvent(channelId, eventJson.getBytes(StandardCharsets.UTF_8));
                }
            }
        });
        // Once dispatch is accepted, even a broker error is a response; never replay it.
        return true;
    }

    void stop() {
        if (stopped.compareAndSet(false, true)) {
            if (nativeInstalled) NativeNodeEmbeddedRuntimeBridge.clearBridgeSink();
            if (running.compareAndSet(true, false)) {
                // No request is outstanding on the common path. Wake the
                // polling thread immediately instead of paying up to one full
                // poll interval on every short execution. When traffic is
                // still pending, retain the bounded drain window below.
                if (pending.get() <= 0) {
                    thread.interrupt();
                }
                try {
                    thread.join(STOP_JOIN_MS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            deleteRecursively(root);
        }
    }

    boolean hasDispatchedCalls() {
        return completed.get() > 0 || failed.get() > 0 || pending.get() > 0;
    }

    String[] nativePayload() {
        LinkedHashMap<String, String> values = new LinkedHashMap<>();
        values.put("embedded_script.bridge_live_enabled", "true");
        values.put("embedded_script.bridge_live_transport", transport);
        values.put("embedded_script.bridge_live_event_count", Integer.toString(eventCount.get()));
        values.put("embedded_script.bridge_live_upload_transport", uploadTransportEnabled ? "pfd" : "inline");
        values.put("embedded_script.bridge_live_upload_count", Integer.toString(uploadCount.get()));
        values.put("embedded_script.bridge_live_request_count", Integer.toString(requestCount.get()));
        values.put("embedded_script.bridge_live_dispatch_count", Integer.toString(completed.get()));
        values.put("embedded_script.bridge_live_dispatch_failed_count", Integer.toString(failed.get()));
        values.put("embedded_script.bridge_live_dispatch_pending_count", Integer.toString(Math.max(0, pending.get())));
        values.put("embedded_script.bridge_live_dispatch_pending_limit", Integer.toString(maxPendingBridgeCalls));
        values.put("embedded_script.bridge_live_dispatch_resource_limited_count", Integer.toString(resourceLimited.get()));
        values.put("embedded_script.bridge_live_dispatch_poll_count", Integer.toString(pollCount.get()));
        values.put("embedded_script.bridge_live_dispatch_started_at_epoch_ms", Long.toString(startedAtEpochMs));
        values.put("embedded_script.bridge_live_dispatch_last_poll_at_epoch_ms", Long.toString(lastPollAtEpochMs.get()));
        values.put("embedded_script.bridge_live_dispatch_last_request_at_epoch_ms", Long.toString(lastRequestAtEpochMs.get()));
        values.put("embedded_script.bridge_live_dispatch_last_response_at_epoch_ms", Long.toString(lastResponseAtEpochMs.get()));
        values.put("embedded_script.bridge_live_dispatch_status", pending.get() <= 0 ? "done" : "pending");
        values.put("embedded_script.bridge_live_responses_json", history.responsesJson());
        values.put("embedded_script.bridge_live_retained_request_count", Integer.toString(history.requestCount()));
        values.put("embedded_script.bridge_live_retained_response_count", Integer.toString(history.responseCount()));
        values.put("embedded_script.runtime_plugin.host_broker.live_dispatch_count", Integer.toString(completed.get()));
        values.put("embedded_script.runtime_plugin.host_broker.live_dispatch_failed_count", Integer.toString(failed.get()));
        values.put("embedded_script.runtime_plugin.host_broker.live_dispatch_pending_count", Integer.toString(Math.max(0, pending.get())));
        values.put("embedded_script.runtime_plugin.host_broker.live_dispatch_status", pending.get() <= 0 ? "done" : "pending");
        return nativePayloadFromMap(values);
    }

    private void loop() {
        while (running.get()) {
            drainRequestFiles();
            sleep(POLL_INTERVAL_MS);
        }
        // stop() may interrupt an idle poll solely to wake this thread. Clear
        // that wake-up signal before the bounded drain so a request racing the
        // final idle check still receives the original response window.
        Thread.interrupted();
        for (int index = 0; index < DRAIN_ITERATIONS; index++) {
            drainRequestFiles();
            if (pending.get() <= 0) {
                return;
            }
            sleep(POLL_INTERVAL_MS);
        }
    }

    private void drainRequestFiles() {
        pollCount.incrementAndGet();
        lastPollAtEpochMs.set(System.currentTimeMillis());
        File[] files = requestDir.listFiles(file -> file.isFile() && file.getName().endsWith(".json"));
        if (files == null || files.length == 0) {
            return;
        }
        Arrays.sort(files, Comparator.comparing(File::getName));
        for (File file : files) {
            dispatchRequestFile(file);
        }
    }

    private void dispatchRequestFile(File file) {
        synchronized (history) {
            // A callback may delete a file after listFiles() captured it. Check
            // existence under the same lock as deletion and request retirement.
            if (!file.isFile() || !history.beginRequest(file.getName())) {
                return;
            }
        }
        String requestText;
        try {
            requestText = readText(file);
        } catch (Throwable error) {
            BridgeRequestIdentity identity = new BridgeRequestIdentity(fileId(file), "", "");
            recordFileResponse(
                    bridgeFailureResponseJson(
                            identity,
                            "AutoJs6 live bridge request could not be read: " + messageOf(error),
                            BRIDGE_PROCESS_DEAD
                    ),
                    identity
            );
            deleteRequestFile(file);
            return;
        }
        BridgeRequestIdentity identity = bridgeRequestIdentity(requestText, fileId(file));
        dispatchRequest(requestText, identity, response -> {
            recordFileResponse(response, identity);
            deleteRequestFile(file);
        });
    }

    private interface ResponseDelivery {
        void deliver(String responseJson);
        default void event(String eventJson) { }
    }

    private void dispatchRequest(String requestText, BridgeRequestIdentity identity, ResponseDelivery delivery) {
        requestCount.incrementAndGet();
        lastRequestAtEpochMs.set(System.currentTimeMillis());
        if (pending.incrementAndGet() > maxPendingBridgeCalls) {
            pending.decrementAndGet();
            resourceLimited.incrementAndGet();
            delivery.deliver(bridgeFailureResponseJson(identity,
                    "AutoJs6 live bridge exceeded " + maxPendingBridgeCalls + " pending calls.",
                    BRIDGE_RESOURCE_LIMIT));
            return;
        }
        AtomicBoolean responded = new AtomicBoolean(false);
        INodeJsHostCapabilityCallback callback = new INodeJsHostCapabilityCallback.Stub() {
            @Override
            public void onResponse(Bundle response) {
                String json = responseJsonFromBundle(response, identity);
                if (response != null) {
                    try (android.os.ParcelFileDescriptor binary = response.getParcelable(NodeJsRuntimeContract.KEY_BRIDGE_BINARY_PFD)) {
                        if (binary != null && !NativeNodeEmbeddedRuntimeBridge.attachBridgeBinary(executionId,
                                identity.id.getBytes(StandardCharsets.UTF_8), binary.getFd(),
                                response.getLong(NodeJsRuntimeContract.KEY_BRIDGE_BINARY_BYTE_COUNT, -1))) {
                            json = bridgeFailureResponseJson(identity, "Binary response attachment is invalid or no longer active.", BRIDGE_PROVIDER_FAILED);
                        }
                    } catch (java.io.IOException | RuntimeException error) {
                        json = bridgeFailureResponseJson(identity, messageOf(error), BRIDGE_PROVIDER_FAILED);
                    }
                }
                if (response != null && response.getBoolean("event", false)) {
                    if (responded.get()) delivery.event(json);
                } else {
                    completeResponse(responded, delivery, json);
                }
            }
        };
        ParcelFileDescriptor upload = null;
        String hostRequestText = requestText;
        if (identity.uploadPath != null) {
            // M20.2 batch 14: hand the runtime's upload file to the host as a read-only descriptor.
            try {
                upload = ParcelFileDescriptor.open(uploadFile(identity), ParcelFileDescriptor.MODE_READ_ONLY);
                hostRequestText = identity.hostRequestJson;
                uploadCount.incrementAndGet();
            } catch (IOException | RuntimeException error) {
                completeResponse(responded, delivery, bridgeFailureResponseJson(identity,
                        "AutoJs6 live bridge upload is not usable: " + messageOf(error), BRIDGE_INVALID_REQUEST));
                return;
            }
        }
        try {
            Bundle brokerRequest = new Bundle();
            brokerRequest.putString(NodeJsRuntimeContract.KEY_BRIDGE_REQUEST_JSON, hostRequestText);
            if (upload != null) {
                brokerRequest.putParcelable(NodeJsRuntimeContract.KEY_BRIDGE_REQUEST_BINARY_PFD, upload);
                brokerRequest.putLong(NodeJsRuntimeContract.KEY_BRIDGE_REQUEST_BINARY_BYTE_COUNT, identity.uploadByteCount);
            }
            hostBroker.dispatch(brokerRequest, callback);
        } catch (Throwable error) {
            completeResponse(responded, delivery,
                    bridgeFailureResponseJson(identity, messageOf(error), BRIDGE_PROVIDER_FAILED));
        } finally {
            if (upload != null) {
                // Binder duplicated the descriptor for the host process; this copy is done.
                try {
                    upload.close();
                } catch (IOException ignored) { }
            }
        }
    }

    private File uploadFile(BridgeRequestIdentity identity) throws IOException {
        if (!uploadTransportEnabled) {
            throw new IOException("the host does not accept descriptor uploads");
        }
        File file = new File(identity.uploadPath).getCanonicalFile();
        if (!uploadDir.getCanonicalFile().equals(file.getParentFile())) {
            throw new IOException("upload path is outside the session upload directory");
        }
        if (!file.isFile()) {
            throw new IOException("upload file is missing");
        }
        long length = file.length();
        if (identity.uploadByteCount < 0L || length != identity.uploadByteCount) {
            throw new IOException("declared " + identity.uploadByteCount + " bytes but the file holds " + length);
        }
        return file;
    }

    private void completeResponse(AtomicBoolean responded, ResponseDelivery delivery, String responseJson) {
        if (responded.compareAndSet(false, true)) {
            // Retire the Java slot before waking Node, which may immediately post again.
            pending.decrementAndGet();
            delivery.deliver(responseJson);
        }
    }

    private void deleteRequestFile(File file) {
        synchronized (history) {
            // If deletion fails, retain the name so a side effect is not replayed.
            if (file.delete() || !file.exists()) {
                history.forgetRequest(file.getName());
            }
        }
    }

    private String responseJsonFromBundle(Bundle response, BridgeRequestIdentity identity) {
        if (response == null) {
            return bridgeFailureResponseJson(
                    identity,
                    "AutoJs6 host capability broker returned an empty response.",
                    BRIDGE_PROVIDER_FAILED
            );
        }
        String responseJson = response.getString(NodeJsRuntimeContract.KEY_BRIDGE_RESPONSE_JSON);
        if (responseJson != null && !responseJson.trim().isEmpty()) {
            return responseJson;
        }
        return bridgeFailureResponseJson(
                identity,
                response.getString(
                        NodeJsRuntimeContract.KEY_BRIDGE_ERROR_MESSAGE,
                        "AutoJs6 host capability broker returned a malformed response."
                ),
                BRIDGE_PROVIDER_FAILED
        );
    }

    private void recordFileResponse(String responseJson, BridgeRequestIdentity identity) {
        recordResponse(responseJson);
        writeResponse(responseJson, identity);
    }

    private void recordResponse(String responseJson) {
        boolean ok = false;
        String diagnosticJson = "null";
        try {
            JSONObject response = new JSONObject(responseJson);
            ok = response.optBoolean("ok", false);
            diagnosticJson = response.toString();
        } catch (Throwable ignored) {
            // Preserve the old null entry for malformed broker responses.
        }
        history.recordResponse(diagnosticJson);
        lastResponseAtEpochMs.set(System.currentTimeMillis());
        completed.incrementAndGet();
        if (!ok) {
            failed.incrementAndGet();
        }
    }

    private void writeResponse(String responseJson, BridgeRequestIdentity fallbackIdentity) {
        String id = responseId(responseJson, fallbackIdentity.id);
        String fileName = safeFileName(id) + ".json";
        File target = new File(responseDir, fileName);
        File temp = new File(responseDir, fileName + ".tmp-" + System.nanoTime());
        try {
            writeText(temp, responseJson);
            if (!temp.renameTo(target)) {
                writeText(target, responseJson);
                temp.delete();
            }
        } catch (Throwable error) {
            temp.delete();
            Log.w(TAG, "Live bridge response write failed.", error);
        }
    }

    private static BridgeRequestIdentity bridgeRequestIdentity(String requestJson, String fallbackId) {
        try {
            JSONObject request = new JSONObject(requestJson);
            String id = nonBlank(request.optString("id"), fallbackId);
            String module = nonBlank(request.optString("module"), "");
            String method = nonBlank(request.optString("method"), "");
            JSONObject upload = request.optJSONObject("upload");
            String uploadPath = upload == null ? null : nonBlank(upload.optString("path"), null);
            if (uploadPath == null) {
                return new BridgeRequestIdentity(id, module, method);
            }
            long uploadByteCount = upload.optLong("byteCount", -1L);
            // The host only needs the size; the path stays inside the plugin process.
            request.put("upload", new JSONObject().put("byteCount", uploadByteCount));
            return new BridgeRequestIdentity(id, module, method, uploadPath, uploadByteCount, request.toString());
        } catch (Throwable ignored) {
            return new BridgeRequestIdentity(fallbackId, "", "");
        }
    }

    private static String bridgeFailureResponseJson(BridgeRequestIdentity request, String message, String code) {
        try {
            return new JSONObject()
                    .put("id", request.id)
                    .put("ok", false)
                    .put("error", new JSONObject()
                            .put("name", "Error")
                            .put("message", nonBlank(message, "AutoJs6 host capability broker dispatch failed."))
                            .put("code", nonBlank(code, BRIDGE_PROVIDER_FAILED))
                            .put("category", bridgeErrorCategory(code))
                            .put("module", request.module)
                            .put("method", request.method)
                    )
                    .toString();
        } catch (Throwable ignored) {
            return "{\"id\":\"invalid\",\"ok\":false,\"error\":{\"name\":\"Error\",\"message\":\"AutoJs6 host capability broker dispatch failed.\",\"code\":\""
                    + BRIDGE_PROVIDER_FAILED
                    + "\",\"category\":\"provider-failed\"}}";
        }
    }

    private static String bridgeErrorCategory(String code) {
        if (BRIDGE_PROCESS_DEAD.equals(code)) {
            return "process-dead";
        }
        if (BRIDGE_RESOURCE_LIMIT.equals(code)) {
            return "resource-limit";
        }
        if (BRIDGE_INVALID_REQUEST.equals(code)) {
            return "invalid-request";
        }
        return "provider-failed";
    }

    private static String responseId(String responseJson, String fallbackId) {
        try {
            return nonBlank(new JSONObject(responseJson).optString("id"), fallbackId);
        } catch (Throwable ignored) {
            return fallbackId;
        }
    }

    private static String fileId(File file) {
        String name = file.getName();
        return nonBlank(name.endsWith(".json") ? name.substring(0, name.length() - 5) : name, "invalid");
    }

    private static String safeFileName(String id) {
        return nonBlank(id, "invalid").replaceAll("[^A-Za-z0-9_.-]", "_");
    }

    private static void sleep(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static String readText(File file) throws IOException {
        long length = file.length();
        if (length < 0L || length > Integer.MAX_VALUE) {
            throw new IOException("Unexpected request file size: " + length);
        }
        byte[] bytes = new byte[(int) length];
        int offset = 0;
        try (FileInputStream input = new FileInputStream(file)) {
            while (offset < bytes.length) {
                int read = input.read(bytes, offset, bytes.length - offset);
                if (read < 0) {
                    break;
                }
                offset += read;
            }
        }
        return new String(bytes, 0, offset, StandardCharsets.UTF_8);
    }

    private static void writeText(File file, String text) throws IOException {
        File parent = file.getParentFile();
        if (parent != null) {
            parent.mkdirs();
        }
        try (FileOutputStream output = new FileOutputStream(file)) {
            output.write((text == null ? "" : text).getBytes(StandardCharsets.UTF_8));
        }
    }

    private static void deleteRecursively(File file) {
        if (file == null || !file.exists()) {
            return;
        }
        if (file.isDirectory()) {
            File[] children = file.listFiles();
            if (children != null) {
                for (File child : children) {
                    deleteRecursively(child);
                }
            }
        }
        file.delete();
    }

    private static String[] nativePayloadFromMap(Map<String, String> values) {
        String[] payload = new String[values.size()];
        int index = 0;
        for (Map.Entry<String, String> entry : values.entrySet()) {
            payload[index++] = entry.getKey() + "=" + (entry.getValue() == null ? "" : entry.getValue());
        }
        return payload;
    }

    private static int clamp(int value, int min, int max) {
        return Math.max(min, Math.min(max, value));
    }

    private static String nonBlank(String value, String fallback) {
        return value == null || value.trim().isEmpty() ? fallback : value;
    }

    private static String messageOf(Throwable error) {
        String message = error.getMessage();
        return message == null || message.isEmpty() ? error.getClass().getName() : message;
    }

    private static final class BridgeRequestIdentity {
        final String id;
        final String module;
        final String method;
        /** M20.2 batch 14: runtime upload file backing this request, or null for inline calls. */
        final String uploadPath;
        final long uploadByteCount;
        /** The request JSON forwarded to the host: the upload path replaced by its byte count. */
        final String hostRequestJson;

        BridgeRequestIdentity(String id, String module, String method) {
            this(id, module, method, null, -1L, null);
        }

        BridgeRequestIdentity(
                String id, String module, String method, String uploadPath, long uploadByteCount, String hostRequestJson
        ) {
            this.id = id;
            this.module = module;
            this.method = method;
            this.uploadPath = uploadPath;
            this.uploadByteCount = uploadByteCount;
            this.hostRequestJson = hostRequestJson;
        }
    }
}
