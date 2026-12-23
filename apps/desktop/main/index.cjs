const {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  protocol,
  session,
  net,
} = require("electron");
const path = require("node:path"),
  fs = require("node:fs/promises"),
  { pathToFileURL } = require("node:url");
const { DatabaseSync } = require("node:sqlite"),
  { spawn } = require("node:child_process"),
  { createHash } = require("node:crypto");
const { createMidiInputs } = require("./midi-input.cjs");
const root = path.resolve(__dirname, "../../.."),
  dist = path.join(root, "dist"),
  analysisDir = app.isPackaged
    ? path.join(process.resourcesPath, "music-analysis")
    : path.join(root, "services/music-analysis"),
  practiceDir = app.isPackaged
    ? path.join(root + ".unpacked", "dist/practice")
    : path.join(root, "public/practice");
protocol.registerSchemesAsPrivileged([
  {
    scheme: "smallkan",
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
    },
  },
]);
let win,
  db,
  media,
  active = false;
let activeAnalysis;
const midiInputs = createMidiInputs((event) => {
  if (win && !win.webContents.isDestroyed())
    win.webContents.send("midi:input", event);
});
const validID = (id) => typeof id === "string" && /^[a-f0-9]{64}$/.test(id);
function safeTrack(t) {
  if (
    !t ||
    !validID(t.id) ||
    !["title", "artist", "genre"].every(
      (k) => typeof t[k] === "string" && t[k].length <= 512,
    ) ||
    !Number.isFinite(t.duration) ||
    t.duration <= 0 ||
    t.duration > 14400
  )
    throw Error("Invalid local track");
  if (t.bpm !== null && (!Number.isFinite(t.bpm) || t.bpm < 30 || t.bpm > 300))
    throw Error("Invalid BPM");
  if (t.key !== null && !/^[A-G](#|b)? (major|minor)$/.test(t.key))
    throw Error("Invalid key");
  if (
    t.firstBeat !== null &&
    (!Number.isFinite(t.firstBeat) ||
      t.firstBeat < 0 ||
      t.firstBeat >= t.duration)
  )
    throw Error("Invalid beatgrid origin");
  if (t.tempoChanges !== undefined) {
    if (!Array.isArray(t.tempoChanges) || t.tempoChanges.length > 64)
      throw Error("Invalid tempo changes");
    let previous = t.firstBeat ?? 0;
    for (const point of t.tempoChanges) {
      if (
        !point ||
        !Number.isFinite(point.time) ||
        point.time <= previous ||
        point.time >= t.duration ||
        !Number.isFinite(point.bpm) ||
        point.bpm < 30 ||
        point.bpm > 300
      )
        throw Error("Invalid tempo change");
      previous = point.time;
    }
  }
  if (
    t.job &&
    (![
      "PENDING",
      "RUNNING",
      "RETRY_WAIT",
      "COMPLETED",
      "FAILED",
      "CANCELLED",
    ].includes(t.job.state) ||
      !Number.isInteger(t.job.attempts) ||
      t.job.attempts < 0)
  )
    throw Error("Invalid analysis job");
  return {
    job: t.job
      ? {
          state: t.job.state,
          attempts: t.job.attempts,
          nextRetryAt: Number.isFinite(t.job.nextRetryAt)
            ? t.job.nextRetryAt
            : undefined,
          error:
            typeof t.job.error === "string"
              ? t.job.error.slice(0, 256)
              : undefined,
        }
      : undefined,
    tempoChanges: t.tempoChanges?.map((p) => ({ time: p.time, bpm: p.bpm })),
    id: t.id,
    title: t.title,
    artist: t.artist,
    genre: t.genre,
    duration: t.duration,
    bpm: t.bpm,
    key: t.key,
    source: "local",
    status: [
      "Pending",
      "Running",
      "Estimated",
      "Manual",
      "Unavailable",
    ].includes(t.status)
      ? t.status
      : "Pending",
    firstBeat: Number.isFinite(t.firstBeat) ? Math.max(0, t.firstBeat) : null,
    confidence: Number.isFinite(t.confidence) ? t.confidence : undefined,
    analysisVersion: String(t.analysisVersion ?? "").slice(0, 80),
    analyzedSeconds: Number.isFinite(t.analyzedSeconds)
      ? Math.max(0, Math.min(90, t.analyzedSeconds))
      : undefined,
  };
}
function rpc(name, fn) {
  ipcMain.handle("library:" + name, (event, ...args) => {
    if (
      !win ||
      event.sender !== win.webContents ||
      event.senderFrame !== win.webContents.mainFrame
    )
      throw Error("Untrusted frame");
    if (!event.senderFrame.url.startsWith("smallkan://studio/"))
      throw Error("Untrusted page");
    return fn(...args);
  });
}
function writeTrack(t) {
  db.exec("BEGIN IMMEDIATE");
  try {
    db.prepare(
      "INSERT INTO track(id,meta) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET meta=excluded.meta",
    ).run(t.id, JSON.stringify(t));
    db.prepare("DELETE FROM track_search WHERE id=?").run(t.id);
    db.prepare("INSERT INTO track_search(id,text) VALUES(?,?)").run(
      t.id,
      [t.title, t.artist, t.genre].join(" "),
    );
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
async function analyze(bytes, requestId) {
  if (
    typeof requestId !== "string" ||
    !/^[a-f0-9-]{36}$/.test(requestId) ||
    active ||
    !(bytes instanceof Uint8Array) ||
    bytes.byteLength > 11025 * 90 * 4 ||
    bytes.byteLength % 4
  )
    throw Error("Invalid or busy analysis job");
  active = true;
  try {
    return await new Promise((resolve, reject) => {
      const child = spawn(
        process.env.SMALLKAN_PYTHON || "python3",
        [path.join(analysisDir, "analyze.py")],
        { stdio: ["pipe", "pipe", "ignore"], windowsHide: true },
      );
      activeAnalysis = { requestId, child };
      let output = "";
      const timeout = setTimeout(() => child.kill(), 45000);
      child.stdout.on("data", (s) => {
        output += s;
        if (output.length > 8192) child.kill();
      });
      child.on("error", (e) => {
        clearTimeout(timeout);
        reject(e);
      });
      child.stdin.on("error", () => {});
      child.on("close", (code) => {
        clearTimeout(timeout);
        try {
          if (code !== 0) throw Error("Python analysis unavailable");
          resolve(JSON.parse(output));
        } catch (e) {
          reject(e);
        }
      });
      child.stdin.end(Buffer.from(bytes));
    });
  } finally {
    active = false;
    activeAnalysis = undefined;
  }
}
app.whenReady().then(async () => {
  const { emptyPreparation, validPreparation, validPlaylistExchange } =
    await import(
      pathToFileURL(
        path.join(root, "packages/music-library/preparation-schema.mjs"),
      ).href
    );
  const home = app.getPath("userData");
  media = path.join(home, "audio");
  await fs.mkdir(media, { recursive: true });
  db = new DatabaseSync(path.join(home, "library.sqlite"));
  db.exec(
    "PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS track(id TEXT PRIMARY KEY,meta TEXT NOT NULL); CREATE VIRTUAL TABLE IF NOT EXISTS track_search USING fts5(id UNINDEXED,text); CREATE TABLE IF NOT EXISTS preparation(id INTEGER PRIMARY KEY CHECK(id=1),revision INTEGER NOT NULL,data TEXT NOT NULL); PRAGMA user_version=2",
  );
  db.prepare(
    "INSERT OR IGNORE INTO preparation(id,revision,data) VALUES(1,0,?)",
  ).run(JSON.stringify(emptyPreparation()));
  rpc("loadPreparation", () => {
    const row = db
      .prepare("SELECT revision,data FROM preparation WHERE id=1")
      .get();
    return { revision: row.revision, data: JSON.parse(row.data) };
  });
  rpc("savePreparation", (data, revision) => {
    if (
      !Number.isSafeInteger(revision) ||
      revision < 0 ||
      !validPreparation(data)
    )
      throw Error("Invalid set preparation");
    const result = db
      .prepare(
        "UPDATE preparation SET revision=revision+1,data=? WHERE id=1 AND revision=?",
      )
      .run(JSON.stringify(data), revision);
    return result.changes ? { revision: revision + 1, data } : null;
  });
  rpc("list", (query = "") => {
    if (typeof query !== "string" || query.length > 512)
      throw Error("Invalid query");
    const words = query.match(/[\p{L}\p{N}]+/gu);
    const rows = words
      ? db
          .prepare(
            "SELECT meta FROM track WHERE id IN (SELECT id FROM track_search WHERE track_search MATCH ?) ORDER BY rowid",
          )
          .all(words.map((w) => '"' + w + '"*').join(" AND "))
      : db.prepare("SELECT meta FROM track ORDER BY rowid").all();
    return rows.map((r) => JSON.parse(r.meta));
  });
  rpc("put", async (t, bytes) => {
    t = safeTrack(t);
    if (
      !(bytes instanceof Uint8Array) ||
      bytes.byteLength > 100 * 1024 * 1024 ||
      createHash("sha256").update(bytes).digest("hex") !== t.id
    )
      throw Error("Invalid audio");
    const target = path.join(media, t.id);
    await fs.writeFile(target + ".part", bytes);
    await fs.rename(target + ".part", target);
    writeTrack(t);
  });
  rpc("update", (t) => {
    t = safeTrack(t);
    if (!db.prepare("SELECT 1 FROM track WHERE id=?").get(t.id))
      throw Error("Missing track");
    writeTrack(t);
  });
  rpc("read", (id) => {
    if (!validID(id)) throw Error("Invalid track");
    return fs.readFile(path.join(media, id));
  });
  rpc("analyze", analyze);
  rpc("cancelAnalysis", (requestId) => {
    if (typeof requestId !== "string" || !/^[a-f0-9-]{36}$/.test(requestId))
      throw Error("Invalid analysis request");
    if (activeAnalysis?.requestId === requestId)
      activeAnalysis.child.kill("SIGKILL");
  });
  const { encodePlaylistText } = await import(
    pathToFileURL(path.join(root, "packages/music-library/playlist-text.mjs"))
      .href
  );
  rpc("exportPlaylist", async (text, format = "json") => {
    if (!["json", "m3u", "pls"].includes(format))
      throw Error("Unsupported playlist format");
    if (
      typeof text !== "string" ||
      Buffer.byteLength(text, "utf8") > 1024 * 1024
    )
      throw Error("Playlist exceeds 1 MiB");
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw Error("Invalid playlist JSON");
    }
    if (!validPlaylistExchange(data)) throw Error("Invalid playlist");
    let output = JSON.stringify(data, null, 2);
    if (format !== "json") {
      if (data.playlist.rules)
        throw Error("Text export requires a resolved smart-playlist snapshot");
      const entries = [];
      for (const id of data.playlist.trackIds) {
        let reference = "smallkan:track:" + id;
        const practice = /^practice-([0-9]{1,6})$/.exec(id);
        const candidate = practice
          ? path.join(practiceDir, practice[1] + ".wav")
          : db.prepare("SELECT id FROM track WHERE id=?").get(id)
            ? path.join(media, id)
            : null;
        if (candidate) {
          try {
            await fs.access(candidate);
            reference = pathToFileURL(candidate).href;
          } catch {
            /* Preserve missing identity without inventing a media path. */
          }
        }
        entries.push({ id, reference });
      }
      output = encodePlaylistText(data.playlist.name, entries, format);
    }
    const extension = format === "m3u" ? "m3u8" : format;
    const choice = await dialog.showSaveDialog(win, {
      title: "Save playlist",
      defaultPath: "smallkan-playlist." + extension,
      filters: [{ name: "smallkan playlist", extensions: [extension] }],
    });
    if (choice.canceled || !choice.filePath) return false;
    await fs.writeFile(choice.filePath, output, "utf8");
    return true;
  });
  rpc("exportRecording", async (bytes, extension) => {
    if (
      !(bytes instanceof Uint8Array) ||
      !bytes.length ||
      bytes.length > 256 * 1024 * 1024 ||
      !["webm", "mp4"].includes(extension)
    )
      throw Error("Unsupported recording or size above 256 MiB");
    const choice = await dialog.showSaveDialog(win, {
      title: "Save master recording",
      defaultPath:
        "smallkan-mix-" +
        new Date().toISOString().replace(/[:.]/g, "-") +
        "." +
        extension,
      filters: [{ name: "Master recording", extensions: [extension] }],
    });
    if (choice.canceled || !choice.filePath) return false;
    await fs.writeFile(choice.filePath, bytes);
    return true;
  });
  protocol.handle("smallkan", async (req) => {
    const u = new URL(req.url);
    if (u.host !== "studio") return new Response(null, { status: 403 });
    const file = path.resolve(
      dist,
      "." + decodeURIComponent(u.pathname === "/" ? "/index.html" : u.pathname),
    );
    if (!file.startsWith(dist + path.sep))
      return new Response(null, { status: 403 });
    return net.fetch(pathToFileURL(file).href);
  });
  session.defaultSession.setPermissionRequestHandler((_w, _p, cb) => cb(false));
  rpc("startMidiPads", () => midiInputs.start());
  rpc("stopMidiPads", () => midiInputs.stop());
  const open = () => {
    win = new BrowserWindow({
      width: 1500,
      height: 990,
      minWidth: 760,
      minHeight: 600,
      backgroundColor: "#101213",
      title: "smallkan",
      webPreferences: {
        preload: path.resolve(__dirname, "../preload/index.cjs"),
        sandbox: true,
        nodeIntegration: false,
        contextIsolation: true,
        backgroundThrottling: false,
      },
    });
    win.webContents.on(
      "did-start-navigation",
      (_event, _url, isInPlace, isMainFrame) => {
        if (isMainFrame && !isInPlace) {
          activeAnalysis?.child.kill("SIGKILL");
          midiInputs.stop();
        }
      },
    );
    win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    win.webContents.on("will-navigate", (e) => e.preventDefault());
    win.loadURL("smallkan://studio/");
    win.on("closed", () => {
      midiInputs.stop();
      win = null;
    });
    win.webContents.on("render-process-gone", () => midiInputs.stop());
  };
  open();
  app.on("activate", () => {
    if (!win) open();
  });
});
app.on("window-all-closed", () => app.quit());
app.on("will-quit", () => {
  midiInputs.stop();
  activeAnalysis?.child.kill("SIGKILL");
  db?.close();
});
