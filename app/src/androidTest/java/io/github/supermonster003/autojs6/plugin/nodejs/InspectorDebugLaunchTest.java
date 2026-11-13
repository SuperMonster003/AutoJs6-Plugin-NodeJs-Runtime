package io.github.supermonster003.autojs6.plugin.nodejs;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.os.Bundle;
import android.os.IBinder;
import android.os.ParcelFileDescriptor;
import android.util.Base64;
import android.util.Log;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.platform.app.InstrumentationRegistry;

import org.autojs.plugin.nodejs.api.INodeJsRuntimeCallback;
import org.autojs.plugin.nodejs.api.INodeJsRuntimePlugin;
import org.autojs.plugin.nodejs.api.NodeJsRuntimeContract;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Assume;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;

import java.io.ByteArrayOutputStream;
import java.io.Closeable;
import java.io.EOFException;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

/**
 * 3-Probe P6.2 (Q32 = A, Q50 - Q53): debug launches that wait for a frontend before the entry
 * script, driven straight through the plugin service with the T56 keys. Key numbers are logged
 * under {@link #TAG} as "metric" lines.
 */
@RunWith(AndroidJUnit4.class)
public final class InspectorDebugLaunchTest {

    private static final String TAG = "InspectorDebugLaunch";
    private static final long BIND_TIMEOUT_MS = 30_000L;
    private static final long LONG_WAIT_MS = 20_000L;
    private static final long SHORT_WAIT_MS = 1_500L;
    private static final String ERROR_CANCELLED = "ERR_AUTOJS6_NODE_SCRIPT_CANCELLED";
    private static final String ERROR_INVALID_REQUEST = "ERR_AUTOJS6_NODE_PLUGIN_INVALID_REQUEST";
    private static final String ERROR_INSPECTOR_OPEN_FAILED = "ERR_AUTOJS6_NODE_INSPECTOR_OPEN_FAILED";
    private static final String PAYLOAD_PREFIX = "embedded_script.runtime_plugin.inspector_launch.";

    private static final String CJS_ENTRY = String.join("\n",
            "const marker = 'entry';",
            "let total = 0;",
            "for (let index = 0; index < 3; ++index) total += index;",
            "console.log('launch.entry.ran=' + marker + ':' + total);",
            "");
    private static final int CJS_BREAKPOINT_LINE = 3;

    private Context context;
    private ServiceConnection connection;
    private INodeJsRuntimePlugin runtime;
    private File workingDirectory;
    private ExecutorService executor;
    private final List<Launch> launches = new ArrayList<>();

    @Before
    public void bindRuntime() throws Exception {
        context = InstrumentationRegistry.getInstrumentation().getTargetContext().getApplicationContext();
        CountDownLatch connected = new CountDownLatch(1);
        AtomicReference<IBinder> binder = new AtomicReference<>();
        connection = new ServiceConnection() {
            @Override
            public void onServiceConnected(ComponentName name, IBinder service) {
                binder.set(service);
                connected.countDown();
            }

            @Override
            public void onServiceDisconnected(ComponentName name) {
            }
        };
        ComponentName component = new ComponentName(
                context.getPackageName(),
                context.getPackageName() + ".NodeJsRuntimePluginService"
        );
        assertTrue(
                "bindService was rejected",
                context.bindService(new Intent().setComponent(component), connection, Context.BIND_AUTO_CREATE)
        );
        assertTrue("bind timed out", connected.await(BIND_TIMEOUT_MS, TimeUnit.MILLISECONDS));
        runtime = INodeJsRuntimePlugin.Stub.asInterface(binder.get());
        assertNotNull("runtime proxy unavailable", runtime);
        workingDirectory = new File(context.getCacheDir(), "inspector-launch-" + UUID.randomUUID());
        assertTrue("unable to create the working directory", workingDirectory.mkdirs());
        executor = Executors.newCachedThreadPool();
    }

    @After
    public void unbindRuntime() {
        for (Launch launch : launches) {
            if (launch.result != null && !launch.result.isDone()) {
                try {
                    runtime.cancelScript(launch.executionId);
                } catch (Exception ignored) {
                }
            }
        }
        if (executor != null) executor.shutdownNow();
        if (connection != null) context.unbindService(connection);
        deleteTree(workingDirectory);
    }

    @Test
    public void cjsLaunchStopsOnTheEntryFirstLineAndHitsAPresetBreakpoint() throws Exception {
        Launch launch = launch("launch-entry.cjs", CJS_ENTRY, 0, LONG_WAIT_MS, null, true);
        Bundle waiting = launch.awaitWaiting(15_000L);
        String entryUrl = assertWaitingEvent(launch, waiting, LONG_WAIT_MS,
                NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL);
        assertTrue("entry URL should name the entry file: " + entryUrl, entryUrl.endsWith("launch-entry.cjs"));
        try (CdpWebSocket cdp = attach(waiting)) {
            enableDebugger(cdp);
            cdp.call("Debugger.setBreakpointByUrl",
                    new JSONObject().put("url", entryUrl).put("lineNumber", CJS_BREAKPOINT_LINE), 5_000L);
            cdp.call("Runtime.runIfWaitingForDebugger", null, 5_000L);
            JSONObject start = cdp.awaitMethod("Debugger.paused", 10_000L).getJSONObject("params");
            JSONObject top = start.getJSONArray("callFrames").getJSONObject(0);
            metric("cjs.start.reason=" + start.optString("reason") + " url=" + cdp.urlOf(top)
                    + " line=" + top.getJSONObject("location").optInt("lineNumber"));
            assertBreakOnStart(launch, cdp, start, entryUrl);
            cdp.call("Debugger.resume", null, 5_000L);
            JSONObject hit = cdp.awaitMethod("Debugger.paused", 10_000L).getJSONObject("params");
            JSONObject hitTop = hit.getJSONArray("callFrames").getJSONObject(0);
            assertEquals("the preset breakpoint must be hit: " + hit,
                    CJS_BREAKPOINT_LINE, hitTop.getJSONObject("location").getInt("lineNumber"));
            assertTrue("paused event should list the preset breakpoint: " + hit,
                    hit.optJSONArray("hitBreakpoints") != null && hit.getJSONArray("hitBreakpoints").length() > 0);
            cdp.call("Debugger.resume", null, 5_000L);
            endSession(cdp);
            Bundle result = launch.result.get(15L, TimeUnit.SECONDS);
            assertSucceeded(result, "launch.entry.ran=entry:3");
            assertPayload(result, "released_by=frontend", "break_on_start_armed=cjs", "break_on_start=true");
        }
    }

    @Test
    public void esmLaunchStopsOnTheEntryFirstLine() throws Exception {
        String source = String.join("\n",
                "const marker = 'esm';",
                "const value = await Promise.resolve(2);",
                "console.log('launch.esm.ran=' + marker + ':' + value);",
                "");
        Launch launch = launch("launch-entry.mjs", source, 0, LONG_WAIT_MS, null, true);
        Bundle waiting = launch.awaitWaiting(15_000L);
        String entryUrl = assertWaitingEvent(launch, waiting, LONG_WAIT_MS,
                NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL);
        try (CdpWebSocket cdp = attach(waiting)) {
            enableDebugger(cdp);
            cdp.call("Debugger.setBreakpointByUrl",
                    new JSONObject().put("url", entryUrl).put("lineNumber", 2), 5_000L);
            cdp.call("Runtime.runIfWaitingForDebugger", null, 5_000L);
            JSONObject start = cdp.awaitMethod("Debugger.paused", 10_000L).getJSONObject("params");
            JSONObject top = start.getJSONArray("callFrames").getJSONObject(0);
            metric("esm.start.reason=" + start.optString("reason") + " url=" + cdp.urlOf(top)
                    + " line=" + top.getJSONObject("location").optInt("lineNumber"));
            assertBreakOnStart(launch, cdp, start, entryUrl);
            cdp.call("Debugger.resume", null, 5_000L);
            JSONObject hit = cdp.awaitMethod("Debugger.paused", 10_000L).getJSONObject("params");
            assertEquals("the preset ESM breakpoint must be hit: " + hit, 2, hit.getJSONArray("callFrames")
                    .getJSONObject(0).getJSONObject("location").getInt("lineNumber"));
            cdp.call("Debugger.resume", null, 5_000L);
            endSession(cdp);
            Bundle result = launch.result.get(15L, TimeUnit.SECONDS);
            assertSucceeded(result, "launch.esm.ran=esm:2");
            assertPayload(result, "released_by=frontend", "break_on_start_armed=esm");
        }
    }

    /**
     * ROADMAP P6.2 acceptance with Node's own client: runs only when the instrumentation argument
     * {@code inspectorExternalClient} is {@code cjs} or {@code mjs}. The PC side
     * ({@code tools/nodejs/inspector/external_client_check.py}) reads the logged port, forwards it
     * with adb, attaches {@code node inspect}, expects "Break on start" in the entry and continues.
     */
    @Test
    public void externalNodeInspectClientStopsOnTheEntryFirstLine() throws Exception {
        String kind = InstrumentationRegistry.getArguments().getString("inspectorExternalClient", "");
        Assume.assumeTrue("needs -e inspectorExternalClient cjs|mjs", "cjs".equals(kind) || "mjs".equals(kind));
        boolean esm = "mjs".equals(kind);
        String source = esm
                ? String.join("\n",
                        "const marker = 'external';",
                        "const value = await Promise.resolve(3);",
                        "console.log('launch.external.ran=' + marker + ':' + value);",
                        "")
                : String.join("\n",
                        "const marker = 'external';",
                        "const value = 1 + 2;",
                        "console.log('launch.external.ran=' + marker + ':' + value);",
                        "");
        long waitMs = 60_000L;
        Launch launch = launch("launch-external." + kind, source, 0, waitMs, null, true);
        Bundle waiting = launch.awaitWaiting(15_000L);
        String entryUrl = assertWaitingEvent(launch, waiting, waitMs,
                NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL);
        metric("external.port=" + waiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT) + " kind=" + kind);
        Bundle result = launch.result.get(waitMs + 60_000L, TimeUnit.MILLISECONDS);
        assertSucceeded(result, "launch.external.ran=external:3");
        assertPayload(result, "released_by=frontend", "break_on_start_armed=" + (esm ? "esm" : "cjs"));
        metric("external.done kind=" + kind + " entry=" + entryUrl.substring(entryUrl.lastIndexOf('/') + 1));
    }

    /**
     * A project run (workspace archive, as the host sends it) puts the entry and its imports in the
     * sandbox named by the remote root. Like Node's own --inspect-brk, an ESM graph pauses in the
     * first module evaluated, which is the leaf dependency here.
     */
    @Test
    public void esmLaunchWithStaticImportsPausesInTheFirstEvaluatedModule() throws Exception {
        String source = String.join("\n",
                "import { answer } from './launch-dep.mjs';",
                "console.log('launch.esm.dep=' + answer);",
                "");
        Launch launch = launchWorkspace("launch-graph.mjs", new String[][]{
                {"launch-graph.mjs", source},
                {"launch-dep.mjs", "export const answer = 40 + 2;\n"},
        }, 0, LONG_WAIT_MS, null, true);
        Bundle waiting = launch.awaitWaiting(15_000L);
        String entryUrl = assertWaitingEvent(launch, waiting, LONG_WAIT_MS,
                NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL);
        String remoteRoot = waiting.getString(NodeJsRuntimeContract.KEY_INSPECTOR_REMOTE_ROOT);
        assertEquals("the entry of a project run lives in the remote root",
                "file://" + remoteRoot + "/launch-graph.mjs", entryUrl);
        String dependencyUrl = "file://" + remoteRoot + "/launch-dep.mjs";
        try (CdpWebSocket cdp = attach(waiting)) {
            enableDebugger(cdp);
            cdp.call("Debugger.setBreakpointByUrl",
                    new JSONObject().put("url", entryUrl).put("lineNumber", 1), 5_000L);
            cdp.call("Runtime.runIfWaitingForDebugger", null, 5_000L);
            JSONObject start = cdp.awaitMethod("Debugger.paused", 10_000L).getJSONObject("params");
            JSONObject top = start.getJSONArray("callFrames").getJSONObject(0);
            metric("esm.graph.start url=" + cdp.urlOf(top)
                    + " line=" + top.getJSONObject("location").optInt("lineNumber"));
            assertBreakOnStart(launch, cdp, start, dependencyUrl);
            cdp.call("Debugger.resume", null, 5_000L);
            JSONObject hit = cdp.awaitMethod("Debugger.paused", 10_000L).getJSONObject("params");
            JSONObject hitTop = hit.getJSONArray("callFrames").getJSONObject(0);
            assertEquals("the entry breakpoint must still be hit: " + hit, entryUrl, cdp.urlOf(hitTop));
            assertEquals(1, hitTop.getJSONObject("location").getInt("lineNumber"));
            cdp.call("Debugger.resume", null, 5_000L);
            endSession(cdp);
            Bundle result = launch.result.get(15L, TimeUnit.SECONDS);
            assertSucceeded(result, "launch.esm.dep=42");
            assertPayload(result, "released_by=frontend", "break_on_start_armed=esm");
        }
    }

    @Test
    public void cancellingWhileWaitingStopsQuicklyWithoutRestartingTheSlot() throws Exception {
        Launch launch = launch("launch-cancel.cjs", CJS_ENTRY, 0, LONG_WAIT_MS, null, false);
        launch.awaitWaiting(15_000L);
        long startedAt = System.nanoTime();
        assertTrue("cancelScript declined the waiting execution", runtime.cancelScript(launch.executionId));
        Bundle result = launch.result.get(10L, TimeUnit.SECONDS);
        long elapsedMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - startedAt);
        metric("cancel.waiting.elapsed_ms=" + elapsedMs);
        assertFalse("a cancelled launch must not succeed", result.getBoolean(NodeJsRuntimeContract.KEY_SUCCEEDED));
        assertEquals(describeResult(result), ERROR_CANCELLED,
                result.getString(NodeJsRuntimeContract.KEY_ERROR_CODE, ""));
        assertFalse("the entry must not run: " + describeResult(result),
                result.getString(NodeJsRuntimeContract.KEY_STDOUT, "").contains("launch.entry.ran"));
        assertTrue("cancel while waiting took " + elapsedMs + " ms", elapsedMs < 2_000L);
        assertSlotStillAlive(result.getInt(NodeJsRuntimeContract.KEY_PID, -1));
    }

    @Test
    public void failTimeoutEndsTheLaunchWithTheWaitTimeoutCode() throws Exception {
        Launch launch = launch("launch-fail.cjs", CJS_ENTRY, 0, SHORT_WAIT_MS,
                NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_FAIL, true);
        launch.awaitWaiting(15_000L);
        long waitingAt = System.nanoTime();
        Bundle result = launch.result.get(15L, TimeUnit.SECONDS);
        long elapsedMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - waitingAt);
        metric("timeout.fail.elapsed_ms=" + elapsedMs);
        assertFalse("a fail timeout must not succeed", result.getBoolean(NodeJsRuntimeContract.KEY_SUCCEEDED));
        assertEquals(describeResult(result), NodeJsRuntimeContract.ERROR_INSPECTOR_WAIT_TIMEOUT,
                result.getString(NodeJsRuntimeContract.KEY_ERROR_CODE, ""));
        assertFalse("a wait timeout is not the wall-clock timeout",
                result.getBoolean(NodeJsRuntimeContract.KEY_TIMED_OUT, false));
        assertFalse("the entry must not run: " + describeResult(result),
                result.getString(NodeJsRuntimeContract.KEY_STDOUT, "").contains("launch.entry.ran"));
        assertTrue("fail timeout ended after " + elapsedMs + " ms",
                elapsedMs >= SHORT_WAIT_MS - 300L && elapsedMs < SHORT_WAIT_MS + 3_000L);
        assertPayload(result, "released_by=timeout");
        assertSlotStillAlive(result.getInt(NodeJsRuntimeContract.KEY_PID, -1));
    }

    @Test
    public void continueTimeoutRunsTheScriptAnyway() throws Exception {
        Launch launch = launch("launch-continue.cjs", CJS_ENTRY, 0, SHORT_WAIT_MS,
                NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_CONTINUE, true);
        assertWaitingEvent(launch, launch.awaitWaiting(15_000L), SHORT_WAIT_MS,
                NodeJsRuntimeContract.INSPECTOR_WAIT_TIMEOUT_ACTION_CONTINUE);
        long waitingAt = System.nanoTime();
        Bundle result = launch.result.get(15L, TimeUnit.SECONDS);
        long elapsedMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - waitingAt);
        metric("timeout.continue.elapsed_ms=" + elapsedMs);
        assertSucceeded(result, "launch.entry.ran=entry:3");
        assertTrue("continue timeout released after " + elapsedMs + " ms", elapsedMs >= SHORT_WAIT_MS - 300L);
        assertPayload(result, "released_by=timeout");
    }

    @Test
    public void zeroWaitAnnouncesTheEndpointAndRunsAtOnce() throws Exception {
        Launch launch = launch("launch-zero.cjs", CJS_ENTRY, 0, 0L, null, false);
        Bundle result = launch.result.get(20L, TimeUnit.SECONDS);
        assertSucceeded(result, "launch.entry.ran=entry:3");
        Bundle waiting = launch.waitingEvent.get();
        assertNotNull("a zero wait still announces the endpoint", waiting);
        assertEquals(0L, waiting.getLong(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS, -1L));
        assertTrue("port " + waiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT),
                waiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT) > 0);
        assertPayload(result, "released_by=none");
    }

    @Test
    public void portZeroGivesConcurrentSlotsTheirOwnPorts() throws Exception {
        Launch first = launch("launch-slot-a.cjs", CJS_ENTRY, 0, LONG_WAIT_MS, null, false);
        Launch second = launch("launch-slot-b.cjs", CJS_ENTRY, 0, LONG_WAIT_MS, null, false);
        Bundle firstWaiting = first.awaitWaiting(20_000L);
        Bundle secondWaiting = second.awaitWaiting(20_000L);
        int firstPort = firstWaiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT);
        int secondPort = secondWaiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT);
        metric("slots.ports=" + firstPort + "," + secondPort);
        assertTrue("ports must be real: " + firstPort + ", " + secondPort, firstPort > 0 && secondPort > 0);
        assertNotEquals("each slot needs its own port", firstPort, secondPort);
        for (Bundle waiting : Arrays.asList(firstWaiting, secondWaiting)) {
            try (CdpWebSocket cdp = attach(waiting)) {
                cdp.call("Runtime.runIfWaitingForDebugger", null, 5_000L);
            }
        }
        Bundle firstResult = first.result.get(15L, TimeUnit.SECONDS);
        Bundle secondResult = second.result.get(15L, TimeUnit.SECONDS);
        assertSucceeded(firstResult, "launch.entry.ran=entry:3");
        assertSucceeded(secondResult, "launch.entry.ran=entry:3");
        assertNotEquals("two launches should run in two slots",
                firstResult.getInt(NodeJsRuntimeContract.KEY_PID), secondResult.getInt(NodeJsRuntimeContract.KEY_PID));
    }

    @Test
    public void takenPortFailsBeforeTheEntryRuns() throws Exception {
        Launch holder = launch("launch-holder.cjs", CJS_ENTRY, 0, LONG_WAIT_MS, null, false);
        int takenPort = holder.awaitWaiting(20_000L).getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT);
        Launch clash = launch("launch-clash.cjs", CJS_ENTRY, takenPort, LONG_WAIT_MS, null, false);
        Bundle result = clash.result.get(20L, TimeUnit.SECONDS);
        metric("open.taken_port=" + takenPort + " code=" + result.getString(NodeJsRuntimeContract.KEY_ERROR_CODE, ""));
        assertFalse("a launch without a listener must not succeed", result.getBoolean(NodeJsRuntimeContract.KEY_SUCCEEDED));
        assertEquals(describeResult(result), ERROR_INSPECTOR_OPEN_FAILED,
                result.getString(NodeJsRuntimeContract.KEY_ERROR_CODE, ""));
        assertNull("no endpoint, no waiting event", clash.waitingEvent.get());
        assertFalse("the entry must not run: " + describeResult(result),
                result.getString(NodeJsRuntimeContract.KEY_STDOUT, "").contains("launch.entry.ran"));
        assertTrue("cancelScript declined the holder", runtime.cancelScript(holder.executionId));
        holder.result.get(10L, TimeUnit.SECONDS);
    }

    @Test
    public void cancellingWhilePausedFallsBackToASlotRestart() throws Exception {
        Launch launch = launch("launch-paused.cjs", CJS_ENTRY, 0, LONG_WAIT_MS, null, true);
        Bundle waiting = launch.awaitWaiting(15_000L);
        long startedAt;
        try (CdpWebSocket cdp = attach(waiting)) {
            enableDebugger(cdp);
            cdp.call("Runtime.runIfWaitingForDebugger", null, 5_000L);
            cdp.awaitMethod("Debugger.paused", 10_000L);
            startedAt = System.nanoTime();
            assertTrue("cancelScript declined the paused execution", runtime.cancelScript(launch.executionId));
            Bundle result = launch.result.get(20L, TimeUnit.SECONDS);
            long elapsedMs = TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - startedAt);
            metric("cancel.paused.elapsed_ms=" + elapsedMs + " code="
                    + result.getString(NodeJsRuntimeContract.KEY_ERROR_CODE, ""));
            assertFalse("a cancelled launch must not succeed", result.getBoolean(NodeJsRuntimeContract.KEY_SUCCEEDED));
            assertTrue("a paused isolate needs the restart fallback, took " + elapsedMs + " ms",
                    elapsedMs >= 2_500L && elapsedMs < 15_000L);
            int pid = result.getInt(NodeJsRuntimeContract.KEY_PID, -1);
            assertTrue("result carried no PID", pid > 0);
            assertFalse("the paused slot process should have been restarted", slotPids().contains(pid));
        }
    }

    @Test
    public void malformedLaunchKeysAreRejectedAndOrdinaryRunsStayUnchanged() throws Exception {
        Bundle badPort = request("launch-bad.cjs", CJS_ENTRY);
        badPort.putString(NodeJsRuntimeContract.KEY_INSPECTOR_PORT, "9229");
        assertRejected(runtime.runScript(badPort, null), NodeJsRuntimeContract.KEY_INSPECTOR_PORT);
        Bundle badAction = request("launch-bad.cjs", CJS_ENTRY);
        badAction.putInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT, 0);
        badAction.putString(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION, "later");
        assertRejected(runtime.runScript(badAction, null), NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION);
        Bundle badWait = request("launch-bad.cjs", CJS_ENTRY);
        badWait.putInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT, 0);
        badWait.putString(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS, "1000");
        assertRejected(runtime.runScript(badWait, null),
                NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS);

        Launch ordinary = new Launch(request("launch-ordinary.cjs", CJS_ENTRY));
        ordinary.request.putLong(NodeJsRuntimeContract.KEY_TIMEOUT_MS, 20_000L);
        Bundle result = runtime.runScript(ordinary.request, ordinary.callback);
        assertSucceeded(result, "launch.entry.ran=entry:3");
        assertEquals("an ordinary run announces no endpoint", null, ordinary.waitingEvent.get());
        String[] payload = result.getStringArray(NodeJsRuntimeContract.KEY_NATIVE_PAYLOAD);
        if (payload != null) {
            for (String line : payload) {
                assertFalse("an ordinary run carries no launch diagnostics: " + line, line.startsWith(PAYLOAD_PREFIX));
            }
        }
    }

    /** Q51: process.binding('inspector') keeps the public module's localhost policy. */
    @Test
    public void internalBindingOpenStaysOnLoopback() throws Exception {
        String source = String.join("\n",
                "const binding = process.binding('inspector');",
                "let outcome;",
                "try { binding.open(0, '0.0.0.0'); outcome = 'listened:' + binding.url(); }",
                "catch (error) { outcome = 'rejected:' + error.code; }",
                "console.log('q51.open-any=' + outcome);",
                "");
        Bundle request = request("q51-open.cjs", source);
        request.putBoolean(NodeJsRuntimeContract.KEY_INSPECTOR_ENABLED, true);
        Bundle result = runtime.runScript(request, null);
        String stdout = result.getString(NodeJsRuntimeContract.KEY_STDOUT, "");
        metric("q51.open-any=" + firstLineValue(stdout, "q51.open-any="));
        assertSucceeded(result, "q51.open-any=rejected:ERR_INVALID_ARG_VALUE");
    }

    /** Q51: no unbounded wait, no abort on bad arguments, and nothing at all without inspectorEnabled. */
    @Test
    public void internalBindingCannotBlockOrAbort() throws Exception {
        String source = String.join("\n",
                "const assert = require('node:assert/strict');",
                "const binding = process.binding('inspector');",
                "assert.throws(() => binding.waitForDebugger(), { code: 'ERR_INVALID_ARG_VALUE' });",
                "assert.throws(() => binding.callAndPauseOnStart(1), { code: 'ERR_INVALID_ARG_VALUE' });",
                "assert.equal(binding.callAndPauseOnStart((a, b) => a + b, undefined, 2, 3), 5);",
                "binding.open(0, 'localhost');",
                "assert.match(String(binding.url()), /^ws:\\/\\/127\\.0\\.0\\.1:\\d+\\//);",
                "require('node:inspector').close();",
                "assert.equal(typeof globalThis.__autojs6_host_internal_require, 'undefined');",
                "assert.equal(typeof globalThis.__autojs6_host_native_inspector, 'undefined');",
                "console.log('q51.enabled-shape=true');",
                "");
        Bundle enabled = request("q51-shape.cjs", source);
        enabled.putBoolean(NodeJsRuntimeContract.KEY_INSPECTOR_ENABLED, true);
        assertSucceeded(runtime.runScript(enabled, null), "q51.enabled-shape=true");

        String disabledSource = String.join("\n",
                "const assert = require('node:assert/strict');",
                "const binding = process.binding('inspector');",
                "assert.throws(() => binding.open(0), e => e.autojs6Code === 'ERR_AUTOJS6_BUILTIN_DISABLED');",
                "assert.throws(() => binding.callAndPauseOnStart(() => 1), e => e.autojs6Code === 'ERR_AUTOJS6_BUILTIN_DISABLED');",
                "assert.equal(binding.url(), undefined);",
                "assert.equal(typeof globalThis.__autojs6_host_native_inspector, 'undefined');",
                "assert.equal(typeof globalThis.__autojs6_host_internal_require, 'undefined');",
                "console.log('q51.disabled-shape=true');",
                "");
        assertSucceeded(runtime.runScript(request("q51-disabled.cjs", disabledSource), null),
                "q51.disabled-shape=true");
    }

    // ---- helpers -------------------------------------------------------------------------

    private Launch launch(
            String sourceName,
            String source,
            int port,
            long waitMs,
            String action,
            boolean breakOnStart
    ) {
        return start(request(sourceName, source), port, waitMs, action, breakOnStart, new Closeable[0]);
    }

    /** Like the host's project runs: the workspace travels as an archive into the plugin's sandbox. */
    private Launch launchWorkspace(
            String entryName,
            String[][] files,
            int port,
            long waitMs,
            String action,
            boolean breakOnStart
    ) throws IOException {
        File input = new File(workingDirectory, "workspace-" + UUID.randomUUID() + ".zip");
        File output = new File(workingDirectory, "workspace-out-" + UUID.randomUUID() + ".zip");
        String entrySource = null;
        try (ZipOutputStream zip = new ZipOutputStream(new FileOutputStream(input))) {
            zipEntry(zip, ".autojs6-workspace-transport/input-manifest-v1.json",
                    "{\"version\":1,\"deleteEligibleFiles\":[]}");
            for (String[] file : files) {
                zipEntry(zip, file[0], file[1]);
                if (file[0].equals(entryName)) entrySource = file[1];
            }
        }
        Bundle request = request(entryName, entrySource);
        request.putInt(NodeJsRuntimeContract.KEY_WORKSPACE_ARCHIVE_TRANSPORT_VERSION, 2);
        request.putString(NodeJsRuntimeContract.KEY_WORKSPACE_RELATIVE_WORKING_DIRECTORY, "");
        ParcelFileDescriptor in = ParcelFileDescriptor.open(input, ParcelFileDescriptor.MODE_READ_ONLY);
        ParcelFileDescriptor out = ParcelFileDescriptor.open(output, ParcelFileDescriptor.MODE_CREATE
                | ParcelFileDescriptor.MODE_READ_WRITE | ParcelFileDescriptor.MODE_TRUNCATE);
        request.putParcelable(NodeJsRuntimeContract.KEY_WORKSPACE_ARCHIVE_INPUT_FD, in);
        request.putParcelable(NodeJsRuntimeContract.KEY_WORKSPACE_ARCHIVE_OUTPUT_FD, out);
        return start(request, port, waitMs, action, breakOnStart, new Closeable[]{in, out});
    }

    private static void zipEntry(ZipOutputStream zip, String name, String source) throws IOException {
        zip.putNextEntry(new ZipEntry(name));
        zip.write(source.getBytes(StandardCharsets.UTF_8));
        zip.closeEntry();
    }

    private Launch start(
            Bundle request,
            int port,
            long waitMs,
            String action,
            boolean breakOnStart,
            Closeable[] resources
    ) {
        request.putInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT, port);
        request.putLong(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS, waitMs);
        if (action != null) request.putString(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION, action);
        request.putBoolean(NodeJsRuntimeContract.KEY_INSPECTOR_BREAK_ON_START, breakOnStart);
        Launch launch = new Launch(request);
        launch.result = executor.submit(() -> {
            try {
                return runtime.runScript(request, launch.callback);
            } finally {
                for (Closeable resource : resources) {
                    try {
                        resource.close();
                    } catch (IOException ignored) {
                        // The service holds its own duplicates of the descriptors.
                    }
                }
            }
        });
        launches.add(launch);
        return launch;
    }

    /** Like the host's debug launch (Q52): no timeoutMs, the wait has its own deadline. */
    private Bundle request(String sourceName, String source) {
        Bundle request = new Bundle();
        request.putInt(NodeJsRuntimeContract.KEY_CONTRACT_VERSION, NodeJsRuntimeContract.CONTRACT_VERSION);
        request.putString(NodeJsRuntimeContract.KEY_EXECUTION_ID, "inspector-launch-" + UUID.randomUUID());
        request.putString(NodeJsRuntimeContract.KEY_SOURCE, source);
        request.putString(NodeJsRuntimeContract.KEY_SOURCE_NAME, new File(workingDirectory, sourceName).getAbsolutePath());
        request.putString(NodeJsRuntimeContract.KEY_WORKING_DIRECTORY, workingDirectory.getAbsolutePath());
        request.putString(NodeJsRuntimeContract.KEY_SANDBOX_ROOT, workingDirectory.getAbsolutePath());
        return request;
    }

    private String assertWaitingEvent(Launch launch, Bundle waiting, long waitMs, String action) {
        assertEquals(launch.executionId, waiting.getString(NodeJsRuntimeContract.KEY_EXECUTION_ID));
        assertEquals("127.0.0.1", waiting.getString(NodeJsRuntimeContract.KEY_INSPECTOR_HOST));
        assertTrue("port " + waiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT),
                waiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT) > 0);
        assertEquals(waitMs, waiting.getLong(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_FOR_FRONTEND_TIMEOUT_MS, -1L));
        assertEquals(action, waiting.getString(NodeJsRuntimeContract.KEY_INSPECTOR_WAIT_TIMEOUT_ACTION));
        // The remote root is the plugin's per-execution sandbox; workspace launches (the host's
        // project runs) put the entry inside it, which launchWorkspace checks.
        String remoteRoot = waiting.getString(NodeJsRuntimeContract.KEY_INSPECTOR_REMOTE_ROOT, "");
        assertTrue("remote root must be an absolute path: " + remoteRoot, remoteRoot.startsWith("/"));
        String entryUrl = waiting.getString(NodeJsRuntimeContract.KEY_INSPECTOR_ENTRY_URL, "");
        assertTrue("entry URL must be the file URL V8 reports: " + entryUrl, entryUrl.startsWith("file:///"));
        metric("waiting.remote_root=" + remoteRoot);
        metric("waiting.entry_url=" + entryUrl);
        return entryUrl;
    }

    private static CdpWebSocket attach(Bundle waiting) throws Exception {
        String host = waiting.getString(NodeJsRuntimeContract.KEY_INSPECTOR_HOST);
        int port = waiting.getInt(NodeJsRuntimeContract.KEY_INSPECTOR_PORT);
        return CdpWebSocket.connect(webSocketDebuggerUrl(host, port));
    }

    private static void enableDebugger(CdpWebSocket cdp) throws Exception {
        cdp.call("Runtime.enable", null, 5_000L);
        cdp.call("Debugger.enable", null, 5_000L);
    }

    /** The /json/list target of a Node Inspector endpoint. */
    private static String webSocketDebuggerUrl(String host, int port) throws Exception {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), 5_000);
            socket.setSoTimeout(5_000);
            OutputStream output = socket.getOutputStream();
            output.write(("GET /json/list HTTP/1.1\r\nHost: " + host + ":" + port + "\r\n\r\n")
                    .getBytes(StandardCharsets.US_ASCII));
            output.flush();
            InputStream input = socket.getInputStream();
            ByteArrayOutputStream header = new ByteArrayOutputStream();
            int matched = 0;
            while (matched < 4) {
                int value = input.read();
                if (value < 0) throw new EOFException("EOF in the /json/list header");
                header.write(value);
                matched = value == "\r\n\r\n".charAt(matched) ? matched + 1 : (value == '\r' ? 1 : 0);
            }
            String head = header.toString(StandardCharsets.US_ASCII.name());
            int length = -1;
            for (String line : head.split("\r\n")) {
                if (line.toLowerCase(Locale.ROOT).startsWith("content-length:")) {
                    length = Integer.parseInt(line.substring(15).trim());
                }
            }
            if (length < 0) throw new IOException("no Content-Length in " + head);
            byte[] body = new byte[length];
            int offset = 0;
            while (offset < length) {
                int count = input.read(body, offset, length - offset);
                if (count < 0) throw new EOFException("EOF in the /json/list body");
                offset += count;
            }
            JSONArray targets = new JSONArray(new String(body, StandardCharsets.UTF_8));
            return targets.getJSONObject(0).getString("webSocketDebuggerUrl");
        }
    }

    private Bundle assertRejected(Bundle result, String key) {
        assertNotNull("runScript returned null", result);
        assertFalse("malformed " + key + " must be rejected", result.getBoolean(NodeJsRuntimeContract.KEY_SUCCEEDED));
        assertEquals(describeResult(result), ERROR_INVALID_REQUEST, result.getString(NodeJsRuntimeContract.KEY_ERROR_CODE, ""));
        assertTrue("rejection should name " + key + ": " + describeResult(result),
                result.getString(NodeJsRuntimeContract.KEY_ERROR_MESSAGE, "").contains(key));
        return result;
    }

    private List<Integer> slotPids() throws Exception {
        List<Integer> pids = new ArrayList<>();
        ArrayList<Bundle> slots = runtime.getRuntimeInfo().getParcelableArrayList("slots");
        if (slots != null) {
            for (Bundle slot : slots) pids.add(slot.getInt("pid", -1));
        }
        return pids;
    }

    private void assertSlotStillAlive(int pid) throws Exception {
        assertTrue("result carried no PID", pid > 0);
        List<Integer> pids = slotPids();
        assertTrue("slot process " + pid + " was restarted; slots now " + pids, pids.contains(pid));
    }

    private static void assertSucceeded(Bundle result, String... expectedLines) {
        assertNotNull("runScript returned null", result);
        assertTrue(describeResult(result), result.getBoolean(NodeJsRuntimeContract.KEY_SUCCEEDED));
        String stdout = result.getString(NodeJsRuntimeContract.KEY_STDOUT, "");
        for (String expectedLine : expectedLines) {
            assertTrue("missing '" + expectedLine + "'; " + describeResult(result), stdout.contains(expectedLine));
        }
    }

    private static void assertPayload(Bundle result, String... expected) {
        String[] payload = result.getStringArray(NodeJsRuntimeContract.KEY_NATIVE_PAYLOAD);
        List<String> lines = payload == null ? new ArrayList<>() : Arrays.asList(payload);
        for (String item : expected) {
            assertTrue("native payload lacks " + item + "; launch payload: " + launchPayload(result),
                    lines.contains(PAYLOAD_PREFIX + item));
        }
    }

    /**
     * Like node --inspect, the runtime waits at exit until an attached frontend leaves: the script
     * ends with Runtime.executionContextDestroyed and the result follows the disconnect.
     */
    private static void endSession(CdpWebSocket cdp) throws Exception {
        cdp.awaitMethod("Runtime.executionContextDestroyed", 15_000L);
        cdp.close();
    }

    private static String launchPayload(Bundle result) {
        if (result == null) return "<no result>";
        String[] payload = result.getStringArray(NodeJsRuntimeContract.KEY_NATIVE_PAYLOAD);
        List<String> found = new ArrayList<>();
        if (payload != null) {
            for (String line : payload) {
                if (line.startsWith(PAYLOAD_PREFIX)) found.add(line.substring(PAYLOAD_PREFIX.length()));
            }
        }
        return found.toString();
    }

    /**
     * Break on start must pause on line 0 of {@code expectedUrl}. On a miss the launch is resumed to
     * the end so the failure carries the launch payload (whether and how the pause was armed).
     */
    private static void assertBreakOnStart(Launch launch, CdpWebSocket cdp, JSONObject start, String expectedUrl)
            throws Exception {
        JSONObject top = start.getJSONArray("callFrames").getJSONObject(0);
        String url = cdp.urlOf(top);
        int line = top.getJSONObject("location").getInt("lineNumber");
        if (expectedUrl.equals(url) && line == 0) return;
        String payload;
        try {
            for (int pauses = 0; pauses < 4; ++pauses) {
                cdp.call("Debugger.resume", null, 5_000L);
                JSONObject next = cdp.awaitAnyMethod(15_000L, "Debugger.paused", "Runtime.executionContextDestroyed");
                if (!"Debugger.paused".equals(next.optString("method"))) break;
            }
        } catch (Exception ignored) {
            // The diagnostics below still report what is known.
        }
        cdp.close();
        try {
            payload = launchPayload(launch.result.get(15L, TimeUnit.SECONDS));
        } catch (Exception error) {
            payload = "<" + error + ">";
        }
        throw new AssertionError("break on start must stop on line 0 of " + expectedUrl + ", got "
                + start.optString("reason") + " at " + url + ":" + line
                + " hitBreakpoints=" + start.optJSONArray("hitBreakpoints") + "; launch payload: " + payload);
    }

    private static String describeResult(Bundle result) {
        return "succeeded=" + result.getBoolean(NodeJsRuntimeContract.KEY_SUCCEEDED) +
                " code=" + result.getString(NodeJsRuntimeContract.KEY_ERROR_CODE, "") +
                " error=" + result.getString(NodeJsRuntimeContract.KEY_ERROR_MESSAGE, "") +
                " stdout=" + result.getString(NodeJsRuntimeContract.KEY_STDOUT, "") +
                " stderr=" + result.getString(NodeJsRuntimeContract.KEY_STDERR, "");
    }

    private static String firstLineValue(String text, String prefix) {
        for (String line : text.split("\n")) {
            if (line.startsWith(prefix)) return line.substring(prefix.length()).trim();
        }
        return "<missing>";
    }

    private static void metric(String text) {
        Log.i(TAG, "metric " + text);
    }

    private static void deleteTree(File target) {
        if (target == null || !target.exists()) return;
        File[] children = target.listFiles();
        if (children != null) {
            for (File child : children) deleteTree(child);
        }
        // Test-only app-private directory; best-effort cleanup.
        target.delete();
    }

    private static final class Launch {
        final Bundle request;
        final String executionId;
        final CountDownLatch waiting = new CountDownLatch(1);
        final AtomicReference<Bundle> waitingEvent = new AtomicReference<>();
        volatile Future<Bundle> result;
        final INodeJsRuntimeCallback callback = new INodeJsRuntimeCallback.Stub() {
            @Override
            public void onEvent(Bundle event) {
                if (NodeJsRuntimeContract.EVENT_INSPECTOR_WAITING.equals(
                        event.getString(NodeJsRuntimeContract.KEY_EVENT_TYPE, ""))) {
                    waitingEvent.compareAndSet(null, new Bundle(event));
                    waiting.countDown();
                }
            }
        };

        Launch(Bundle request) {
            this.request = request;
            this.executionId = request.getString(NodeJsRuntimeContract.KEY_EXECUTION_ID);
        }

        Bundle awaitWaiting(long timeoutMs) throws Exception {
            long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(timeoutMs);
            while (!waiting.await(25L, TimeUnit.MILLISECONDS)) {
                if (result != null && result.isDone()) {
                    throw new AssertionError("launch ended before waiting: " + describeResult(result.get()));
                }
                if (System.nanoTime() >= deadline) {
                    throw new AssertionError("no " + NodeJsRuntimeContract.EVENT_INSPECTOR_WAITING
                            + " event within " + timeoutMs + " ms");
                }
            }
            return waitingEvent.get();
        }
    }

    private static final class CdpWebSocket implements Closeable {
        private static final int MAX_FRAME_BYTES = 4 * 1024 * 1024;
        private final Socket socket;
        private final InputStream input;
        private final OutputStream output;
        private final SecureRandom random = new SecureRandom();
        private int nextId = 1;

        private CdpWebSocket(Socket socket) throws IOException {
            this.socket = socket;
            socket.setTcpNoDelay(true);
            this.input = socket.getInputStream();
            this.output = socket.getOutputStream();
        }

        static CdpWebSocket connect(String url) throws Exception {
            URI uri = URI.create(url);
            if (!"ws".equals(uri.getScheme()) || !"127.0.0.1".equals(uri.getHost())) {
                throw new IllegalArgumentException("expected loopback ws URL: " + url);
            }
            Socket socket = new Socket();
            socket.connect(new InetSocketAddress(uri.getHost(), uri.getPort()), 5_000);
            socket.setSoTimeout(15_000);
            CdpWebSocket webSocket = new CdpWebSocket(socket);
            webSocket.handshake(uri);
            return webSocket;
        }

        private void handshake(URI uri) throws Exception {
            byte[] nonce = new byte[16];
            random.nextBytes(nonce);
            String key = Base64.encodeToString(nonce, Base64.NO_WRAP);
            String request = "GET " + uri.getRawPath() + " HTTP/1.1\r\n" +
                    "Host: 127.0.0.1:" + uri.getPort() + "\r\n" +
                    "Upgrade: websocket\r\n" +
                    "Connection: Upgrade\r\n" +
                    "Sec-WebSocket-Key: " + key + "\r\n" +
                    "Sec-WebSocket-Version: 13\r\n\r\n";
            output.write(request.getBytes(StandardCharsets.US_ASCII));
            output.flush();
            ByteArrayOutputStream header = new ByteArrayOutputStream();
            int matched = 0;
            while (header.size() < 16 * 1024) {
                int value = input.read();
                if (value < 0) throw new EOFException("EOF during inspector WebSocket handshake");
                header.write(value);
                matched = value == "\r\n\r\n".charAt(matched) ? matched + 1 : (value == '\r' ? 1 : 0);
                if (matched == 4) break;
            }
            String response = header.toString(StandardCharsets.US_ASCII.name());
            if (!response.startsWith("HTTP/1.1 101")) {
                throw new IOException("inspector WebSocket upgrade failed: " + response);
            }
        }

        /** Sends a command and waits for its response; events that arrive meanwhile are kept. */
        synchronized JSONObject call(String method, JSONObject params, long timeoutMs) throws Exception {
            int id = nextId++;
            JSONObject message = new JSONObject().put("id", id).put("method", method);
            if (params != null) message.put("params", params);
            sendFrame(0x1, message.toString().getBytes(StandardCharsets.UTF_8));
            JSONObject response = awaitMessage(item -> item.optInt("id", -1) == id, timeoutMs);
            if (response.has("error")) throw new IOException(method + " failed: " + response);
            return response;
        }

        private final List<JSONObject> pending = new ArrayList<>();
        private final Map<String, String> scriptUrls = new HashMap<>();

        /** CallFrame.url is deprecated and left empty by V8; the url comes from Debugger.scriptParsed. */
        synchronized String urlOf(JSONObject callFrame) {
            String scriptId = callFrame.optJSONObject("location") == null
                    ? "" : callFrame.optJSONObject("location").optString("scriptId");
            String url = scriptUrls.get(scriptId);
            return url == null ? "<script " + scriptId + ">" : url;
        }

        synchronized JSONObject awaitMethod(String method, long timeoutMs) throws Exception {
            return awaitMessage(item -> method.equals(item.optString("method")), timeoutMs);
        }

        synchronized JSONObject awaitAnyMethod(long timeoutMs, String... methods) throws Exception {
            List<String> wanted = Arrays.asList(methods);
            return awaitMessage(item -> wanted.contains(item.optString("method")), timeoutMs);
        }

        private JSONObject awaitMessage(MessagePredicate predicate, long timeoutMs) throws Exception {
            for (int index = 0; index < pending.size(); ++index) {
                if (predicate.matches(pending.get(index))) return pending.remove(index);
            }
            long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(timeoutMs);
            while (System.nanoTime() < deadline) {
                Frame frame = readFrame();
                if (frame.opcode == 0x8) throw new EOFException("inspector WebSocket closed");
                if (frame.opcode == 0x9) {
                    sendFrame(0xA, frame.payload);
                    continue;
                }
                if (frame.opcode != 0x1) continue;
                JSONObject message = new JSONObject(new String(frame.payload, StandardCharsets.UTF_8));
                if ("Debugger.scriptParsed".equals(message.optString("method"))) {
                    JSONObject params = message.optJSONObject("params");
                    if (params != null) scriptUrls.put(params.optString("scriptId"), params.optString("url"));
                }
                if (predicate.matches(message)) return message;
                if (message.has("method") && !"Debugger.scriptParsed".equals(message.optString("method"))) {
                    pending.add(message);
                }
            }
            throw new IOException("timed out waiting for an inspector CDP message");
        }

        private Frame readFrame() throws IOException {
            int first = readByte();
            int second = readByte();
            int opcode = first & 0x0f;
            boolean masked = (second & 0x80) != 0;
            long length = second & 0x7f;
            if (length == 126) {
                length = ((long) readByte() << 8) | readByte();
            } else if (length == 127) {
                length = 0L;
                for (int index = 0; index < 8; ++index) length = (length << 8) | readByte();
            }
            if (length < 0L || length > MAX_FRAME_BYTES) {
                throw new IOException("inspector frame is too large: " + length);
            }
            byte[] mask = masked ? readFully(4) : null;
            byte[] payload = readFully((int) length);
            if (mask != null) {
                for (int index = 0; index < payload.length; ++index) payload[index] ^= mask[index & 3];
            }
            return new Frame(opcode, payload);
        }

        /**
         * Sends a frame with one write. Node 26.13's inspector frame decoder reads past its buffer when
         * the last few bytes of a frame arrive in a later read (fixed upstream in nodejs/node 93df195185)
         * and the runtime process crashes, so the frame must not be dribbled out byte by byte.
         */
        private void sendFrame(int opcode, byte[] payload) throws IOException {
            ByteArrayOutputStream frame = new ByteArrayOutputStream(payload.length + 14);
            frame.write(0x80 | opcode);
            if (payload.length <= 125) {
                frame.write(0x80 | payload.length);
            } else if (payload.length <= 0xffff) {
                frame.write(0x80 | 126);
                frame.write((payload.length >>> 8) & 0xff);
                frame.write(payload.length & 0xff);
            } else {
                frame.write(0x80 | 127);
                long payloadLength = payload.length;
                for (int shift = 56; shift >= 0; shift -= 8) frame.write((int) ((payloadLength >>> shift) & 0xff));
            }
            byte[] mask = new byte[4];
            random.nextBytes(mask);
            frame.write(mask, 0, mask.length);
            for (int index = 0; index < payload.length; ++index) frame.write(payload[index] ^ mask[index & 3]);
            output.write(frame.toByteArray());
            output.flush();
        }

        private int readByte() throws IOException {
            int value = input.read();
            if (value < 0) throw new EOFException("inspector WebSocket EOF");
            return value;
        }

        private byte[] readFully(int length) throws IOException {
            byte[] bytes = new byte[length];
            int offset = 0;
            while (offset < length) {
                int count = input.read(bytes, offset, length - offset);
                if (count < 0) throw new EOFException("inspector WebSocket EOF");
                offset += count;
            }
            return bytes;
        }

        @Override
        public void close() throws IOException {
            try {
                sendFrame(0x8, new byte[]{0x03, (byte) 0xE8});
            } catch (IOException ignored) {
            }
            socket.close();
        }

        private interface MessagePredicate {
            boolean matches(JSONObject message);
        }

        private static final class Frame {
            final int opcode;
            final byte[] payload;

            Frame(int opcode, byte[] payload) {
                this.opcode = opcode;
                this.payload = payload;
            }
        }
    }
}
