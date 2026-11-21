package io.github.supermonster003.autojs6.plugin.nodejs;

import org.json.JSONObject;
import org.junit.Rule;
import org.junit.Test;
import org.junit.rules.TemporaryFolder;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

/**
 * The plugin side of the argument file channel (3-Paper PDF Q320 (c)): the host offer the service forwards to the runtime,
 * and the removal of session directories that a killed runtime process left behind.
 */
public final class PluginNodeBridgeArgsUploadTest {
    @Rule
    public final TemporaryFolder temporary = new TemporaryFolder();

    private static final String OFFER = "{\"version\":1,\"maxBytes\":16842752,"
            + "\"operations\":{\"pdf.start\":{\"inlineMaxBytes\":32768,\"maxBytes\":16842752}}}";

    @Test
    public void theOfferIsKeptOnlyWithTheExpectedShape() throws Exception {
        JSONObject kept = new JSONObject(PluginNodeBridgeFileTransportSession.argsUploadOffer(OFFER));
        assertEquals(32768, kept.getJSONObject("operations").getJSONObject("pdf.start").getInt("inlineMaxBytes"));
        // Hosts without the channel, a future version and malformed offers keep every call inline.
        assertNull(PluginNodeBridgeFileTransportSession.argsUploadOffer(null));
        assertNull(PluginNodeBridgeFileTransportSession.argsUploadOffer(""));
        assertNull(PluginNodeBridgeFileTransportSession.argsUploadOffer("{\"version\":2,\"operations\":{}}"));
        assertNull(PluginNodeBridgeFileTransportSession.argsUploadOffer("{\"version\":1}"));
        assertNull(PluginNodeBridgeFileTransportSession.argsUploadOffer("[1]"));
        StringBuilder huge = new StringBuilder("{\"version\":1,\"operations\":{\"x\":\"");
        while (huge.length() <= PluginNodeBridgeFileTransportSession.MAX_ARGS_UPLOAD_OFFER_CHARS) huge.append('a');
        assertNull(PluginNodeBridgeFileTransportSession.argsUploadOffer(huge.append("\"}}").toString()));
    }

    @Test
    public void sessionsOfGoneProcessesAreRemovedAndLiveOnesKept() throws IOException {
        File parent = temporary.newFolder("nodejs-bridge-live");
        File current = session(parent, "current", null);
        File dead = session(parent, "dead", "999999999");
        File malformed = session(parent, "malformed", "not-a-pid");
        File oldUnowned = session(parent, "old-unowned", null);
        File youngUnowned = session(parent, "young-unowned", null);
        long now = System.currentTimeMillis();
        assertTrue(oldUnowned.setLastModified(now - PluginNodeBridgeFileTransportSession.UNOWNED_STALE_MILLIS - 60_000L));
        assertEquals(3, PluginNodeBridgeFileTransportSession.pruneStaleSessions(parent, current, "io.github.example", now));
        assertTrue(current.isDirectory());
        assertFalse(dead.exists());
        assertFalse(malformed.exists());
        assertFalse(oldUnowned.exists());
        assertTrue(youngUnowned.isDirectory());
    }

    @Test
    public void nothingIsRemovedWithoutAKnownOwnPackage() throws IOException {
        File parent = temporary.newFolder("nodejs-bridge-live");
        File dead = session(parent, "dead", "999999999");
        assertEquals(0, PluginNodeBridgeFileTransportSession.pruneStaleSessions(parent, null, null, System.currentTimeMillis()));
        assertTrue(dead.isDirectory());
        assertFalse(PluginNodeBridgeFileTransportSession.processRunsPackage("999999999", "io.github.example"));
        assertFalse(PluginNodeBridgeFileTransportSession.processRunsPackage("1; rm", "io.github.example"));
    }

    private static File session(File parent, String name, String ownerPid) throws IOException {
        File directory = new File(parent, name);
        File uploads = new File(directory, "uploads");
        assertTrue(uploads.mkdirs());
        try (FileOutputStream output = new FileOutputStream(new File(uploads, "args-1.json"))) {
            output.write("[1]".getBytes(StandardCharsets.UTF_8));
        }
        if (ownerPid != null) {
            try (FileOutputStream output = new FileOutputStream(new File(directory, PluginNodeBridgeFileTransportSession.OWNER_FILE_NAME))) {
                output.write(ownerPid.getBytes(StandardCharsets.UTF_8));
            }
        }
        return directory;
    }
}
