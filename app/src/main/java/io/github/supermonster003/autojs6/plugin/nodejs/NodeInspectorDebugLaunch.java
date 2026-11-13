package io.github.supermonster003.autojs6.plugin.nodejs;

import android.os.Bundle;
import android.os.Handler;
import android.os.RemoteException;
import android.util.Log;

import org.autojs.plugin.nodejs.api.INodeJsRuntimeCallback;
import org.autojs.plugin.nodejs.api.NodeJsRuntimeContract;
import org.json.JSONException;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 3-Probe debug launch (P6.2, Q32 = A). Reads the {@code inspector*} request keys, hands the
 * bootstrap its configuration as the {@link #RUNTIME_MODULE_NAME} runtime module and turns the
 * bootstrap's "waiting" signal into {@link NodeJsRuntimeContract#EVENT_INSPECTOR_WAITING}.
 * <p>
 * The bootstrap opens the Inspector on 127.0.0.1 and blocks in the internal {@code waitForDebugger}
 * before the entry script. The "fail" deadline lives here: it stops the waiting execution through
 * the cooperative stop (about 20 ms, no process restart) and the result reports
 * {@link NodeJsRuntimeContract#ERROR_INSPECTOR_WAIT_TIMEOUT}. The "continue" deadline lives in the
 * bootstrap, where a bridge-internal Worker session releases the wait.
 */
final class NodeInspectorDebugLaunch {

    static final String RUNTIME_MODULE_NAME = "autojs6:inspector-launch";
    static final String HOST = "127.0.0.1";

    private static final String TAG = "NodeInspectorLaunch";
    private static final int CONFIG_SCHEMA_VERSION = 1;
    private static final int PHASE_IDLE = 0;
    private static final int PHASE_WAITING = 1;
    private static final int PHASE_RELEASED = 2;
    private static final int PHASE_TIMED_OUT = 3;
    private static final int PHASE_CLOSED = 4;

    interface WaitTimeoutHandler {
        void onInspectorWaitTimeout(NodeInspectorDebugLaunch launch);
    }

    final String executionId;
    final int requestedPort;
    final long waitMs;
    final String timeoutAction;
    final boolean breakOnStart;

    private final AtomicInteger phase = new AtomicInteger(PHASE_IDLE);
    private volatile Handler deadlineHandler;
    private volatile Runnable deadline;
    private volatile int listeningPort = -1;
    private volatile String releasedBy = "";
    private volatile long waitedMs = -1L;
    private volatile String breakOnStartArmedVia = "none";

    private NodeInspectorDebugLaunch(
            String executionId,
            int requestedPort,
            long waitMs,
            String timeoutAction,
            boolean breakOnStart
    ) {
        this.executionId = executionId;
        this.requestedPort = requestedPort;
        this.waitMs = waitMs;
        this.timeoutAction = timeoutAction;
        this.breakOnStart = breakOnStart;
    }

    /** A request is a debug launch when it carries {@link NodeJsRuntimeContract#KEY_INSPECTOR_PORT}. */
    static boolean requested(Bundle request) {
        return request != null && request.containsKey(NodeJsRuntimeContract.KEY_INSPECTOR_PORT);
    }

    /** A readable reason when the debug-launch keys are malformed, otherwise null. */
    @SuppressWarnings("deprecation")
    static String invalidReason(Bundle request) {
        if (!requested(request)) {
            return null;
        }
        Object port = request.get(NodeJsRuntimeContract.KEY_INSPECTOR_PORT);
        if (!(port instanceof Integer) || (Integer) port < 0 || (Integer) port > 65535) {
            return NodeJsRuntimeContract.KEY_INSPECTOR_PORT + " must be an int from 0 to 65535.";
        }
        Object wait = request.get(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS);
        if (wait != null && !(wait instanceof Long) && !(wait instanceof Integer)) {
            return NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS + " must be a long.";
        }
        Object action = request.get(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION);
        if (action != null
                && !NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL.equals(action)
                && !NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_CONTINUE.equals(action)) {
            return NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION + " must be \""
                    + NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL + "\" or \""
                    + NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_CONTINUE + "\".";
        }
        Object breakOnStart = request.get(NodeJsRuntimeContract.KEY_INSPECTOR_BREAK_ON_START);
        if (breakOnStart != null && !(breakOnStart instanceof Boolean)) {
            return NodeJsRuntimeContract.KEY_INSPECTOR_BREAK_ON_START + " must be a boolean.";
        }
        return null;
    }

    /** Null for an ordinary execution (or malformed keys, which request validation rejects first). */
    @SuppressWarnings("deprecation")
    static NodeInspectorDebugLaunch fromRequest(Bundle request) {
        if (!requested(request) || invalidReason(request) != null) {
            return null;
        }
        Object rawWait = request.get(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS);
        long wait = rawWait instanceof Number ? ((Number) rawWait).longValue() : 0L;
        wait = Math.max(0L, Math.min(wait, NodeJsRuntimeContract.MAX_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS));
        return new NodeInspectorDebugLaunch(
                request.getString(NodeJsRuntimeContract.KEY_EXECUTION_ID, ""),
                request.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT),
                wait,
                request.getString(
                        NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION,
                        NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL
                ),
                request.getBoolean(NodeJsRuntimeContract.KEY_INSPECTOR_BREAK_ON_START, false)
        );
    }

    String configJson() {
        try {
            return new JSONObject()
                    .put("schemaVersion", CONFIG_SCHEMA_VERSION)
                    .put("host", HOST)
                    .put("port", requestedPort)
                    .put("waitMs", waitMs)
                    .put("timeoutAction", timeoutAction)
                    .put("breakOnStart", breakOnStart)
                    .toString();
        } catch (JSONException error) {
            throw new IllegalStateException(error);
        }
    }

    /**
     * Runs on the Node main thread, synchronously inside the bootstrap: "waiting" arrives after the
     * Inspector listens and before the bootstrap blocks; "released" arrives once the wait returned.
     */
    void onSignal(
            byte[] signal,
            INodeJsRuntimeCallback callback,
            Handler handler,
            WaitTimeoutHandler timeoutHandler
    ) {
        JSONObject json;
        try {
            json = new JSONObject(new String(signal, StandardCharsets.UTF_8));
        } catch (JSONException error) {
            Log.w(TAG, "Ignoring a malformed inspector signal.", error);
            return;
        }
        String type = json.optString("type");
        if ("waiting".equals(type)) {
            if (!phase.compareAndSet(PHASE_IDLE, waitMs > 0L ? PHASE_WAITING : PHASE_RELEASED)) {
                return;
            }
            listeningPort = json.optInt("port", requestedPort);
            if (waitMs > 0L
                    && NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL.equals(timeoutAction)
                    && handler != null) {
                Runnable task = () -> {
                    if (phase.compareAndSet(PHASE_WAITING, PHASE_TIMED_OUT)) {
                        releasedBy = "timeout";
                        timeoutHandler.onInspectorWaitTimeout(this);
                    }
                };
                deadlineHandler = handler;
                deadline = task;
                handler.postDelayed(task, waitMs);
            }
            deliverWaitingEvent(json, callback);
        } else if ("released".equals(type)) {
            if (phase.compareAndSet(PHASE_WAITING, PHASE_RELEASED)) {
                releasedBy = json.optString("by", "frontend");
                waitedMs = json.optLong("waitedMs", -1L);
            }
            cancelDeadline();
        } else if ("armed".equals(type)) {
            breakOnStartArmedVia = json.optString("via", "unknown");
        }
    }

    /** Ends the deadline whatever happened; the execution is over. */
    void close() {
        int current;
        do {
            current = phase.get();
            if (current == PHASE_TIMED_OUT || current == PHASE_CLOSED) {
                break;
            }
        } while (!phase.compareAndSet(current, PHASE_CLOSED));
        cancelDeadline();
    }

    String[] nativePayload() {
        List<String> payload = new ArrayList<>();
        String prefix = "embedded_script.runtime_plugin.inspector_launch.";
        payload.add(prefix + "requested_port=" + requestedPort);
        payload.add(prefix + "port=" + listeningPort);
        payload.add(prefix + "wait_ms=" + waitMs);
        payload.add(prefix + "timeout_action=" + timeoutAction);
        payload.add(prefix + "break_on_start=" + breakOnStart);
        payload.add(prefix + "break_on_start_armed=" + breakOnStartArmedVia);
        payload.add(prefix + "released_by=" + (releasedBy.isEmpty() ? "none" : releasedBy));
        payload.add(prefix + "waited_ms=" + waitedMs);
        return payload.toArray(new String[0]);
    }

    private void cancelDeadline() {
        Handler handler = deadlineHandler;
        Runnable task = deadline;
        if (handler != null && task != null) {
            handler.removeCallbacks(task);
        }
    }

    private void deliverWaitingEvent(JSONObject json, INodeJsRuntimeCallback callback) {
        if (callback == null) {
            return;
        }
        String host = json.optString("host", HOST);
        Bundle event = new Bundle();
        event.putString(NodeJsRuntimeContract.KEY_EVENT_TYPE, NodeJsRuntimeContract.EVENT_INSPECTOR_WAITING);
        event.putString(NodeJsRuntimeContract.KEY_EVENT_LEVEL, "INFO");
        event.putString(
                NodeJsRuntimeContract.KEY_EVENT_TEXT,
                waitMs > 0L
                        ? "Debugger listening on " + host + ":" + listeningPort + ", waiting up to "
                        + waitMs + " ms for a frontend."
                        : "Debugger listening on " + host + ":" + listeningPort + "."
        );
        event.putString(NodeJsRuntimeContract.KEY_EXECUTION_ID, executionId);
        event.putString(NodeJsRuntimeContract.KEY_INSPECTOR_HOST, host);
        event.putInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT, listeningPort);
        event.putString(NodeJsRuntimeContract.KEY_INSPECTOR_ENTRY_URL, json.optString("entryUrl", ""));
        event.putString(NodeJsRuntimeContract.KEY_INSPECTOR_REMOTE_ROOT, json.optString("remoteRoot", ""));
        event.putLong(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS, waitMs);
        event.putString(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION, timeoutAction);
        try {
            callback.onEvent(event);
        } catch (RemoteException error) {
            Log.w(TAG, "Runtime callback failed for " + NodeJsRuntimeContract.EVENT_INSPECTOR_WAITING + ".", error);
        }
    }
}
