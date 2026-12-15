import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname);
const DIST_DIR = path.join(ROOT, 'dist');
const SAVE_DIR = path.join(ROOT, 'savefile');
const LIMIT = 16 * 1024 * 1024;
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function validSave(value) {
  if (!isPlainObject(value) || value.format !== 1) {
    throw new Error('Unknown save file format');
  }
  const { game, preferences: prefs } = value;
  if (!isPlainObject(game) || game.version !== 5) {
    throw new Error('Expected a version 5 game save');
  }
  for (const key of ['stage', 'id', 'level', 'round']) {
    if (!Number.isInteger(game[key])) {
      throw new Error(`Invalid game field: ${key}`);
    }
  }
  if (
    !(game.stage >= 0 && game.stage < 33) ||
    !(game.id >= 0 && game.id < 9) ||
    game.level < 1 ||
    game.round < 1
  ) {
    throw new Error('Invalid game level or location');
  }
  for (const key of ['hp', 'xp', 'x', 'seed', 'total']) {
    const n = game[key];
    if (typeof n !== 'number' || !Number.isFinite(n)) {
      throw new Error(`Invalid game field: ${key}`);
    }
  }
  for (const key of ['cleared', 'found', 'opened']) {
    if (!Array.isArray(game[key])) {
      throw new Error(`Invalid game field: ${key}`);
    }
  }
  if (
    !isPlainObject(prefs) ||
    !isPlainObject(prefs.keys) ||
    !isPlainObject(prefs.quick) ||
    typeof prefs.sound !== 'boolean'
  ) {
    throw new Error('Invalid save preferences');
  }
  return value;
}

function encodeSave(value) {
  return Buffer.from(`${JSON.stringify(value)}\n`, 'utf-8');
}

function atomicWrite(filePath, contentBuffer) {
  const dir = path.dirname(filePath);
  const tmpName = `.penpen-${process.pid}-${crypto.randomBytes(6).toString('hex')}`;
  const tmpPath = path.join(dir, tmpName);
  try {
    const fd = fs.openSync(tmpPath, 'w');
    try {
      fs.writeFileSync(fd, contentBuffer);
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(tmpPath, filePath);
  } finally {
    if (fs.existsSync(tmpPath)) {
      fs.rmSync(tmpPath, { force: true });
    }
  }
}

class SaveStore {
  constructor(directory) {
    this.directory = directory;
    fs.mkdirSync(this.directory, { recursive: true });
    this.path = path.join(this.directory, 'penpen-save.json');
    this.backup = path.join(this.directory, 'penpen-save.previous.json');
    this.session = null;
    this.sequence = 0;
  }

  read() {
    if (!fs.existsSync(this.path)) {
      if (fs.existsSync(this.backup)) {
        throw new Error('Main save missing; recover the previous save first');
      }
      return { raw: null, save: null };
    }
    const raw = fs.readFileSync(this.path);
    if (raw.length > LIMIT) {
      throw new Error('Save exceeds the size limit');
    }
    const parsed = validSave(JSON.parse(raw.toString('utf-8')));
    return { raw, save: parsed };
  }

  begin() {
    const { save } = this.read();
    this.session = crypto.randomBytes(32).toString('base64url');
    this.sequence = 0;
    return { session: this.session, save };
  }

  write(request) {
    if (!isPlainObject(request)) {
      throw new Error('Invalid request');
    }
    if (this.session === null || request.session !== this.session) {
      return [409, { error: 'Another tab or server restart owns the save. Reload this page.' }];
    }
    const seq = request.sequence;
    if (!Number.isInteger(seq) || seq < 1) {
      throw new Error('Invalid sequence');
    }
    if (seq <= this.sequence) {
      return [200, { ok: true, ignored: true }];
    }
    const raw = encodeSave(validSave(request.save));
    if (raw.length > LIMIT) {
      throw new Error('Save exceeds the size limit');
    }
    const { raw: previous, save: oldSave } = this.read();
    if (!previous || !previous.equals(raw)) {
      if (previous !== null) {
        const migrationBackup = path.join(this.directory, 'penpen-save.pre-v27.2.json');
        if (
          oldSave &&
          !oldSave.game?.nelVersion &&
          request.save?.game?.nelVersion &&
          !fs.existsSync(migrationBackup)
        ) {
          atomicWrite(migrationBackup, previous);
        }
        const sharedBackup = path.join(this.directory, 'penpen-save.pre-v27.3.json');
        if (
          oldSave &&
          !oldSave.game?.sharedBuildVersion &&
          request.save?.game?.sharedBuildVersion &&
          !fs.existsSync(sharedBackup)
        ) {
          atomicWrite(sharedBackup, previous);
        }
        const attackBackup = path.join(this.directory, 'penpen-save.pre-v29.json');
        if (
          oldSave &&
          !oldSave.game?.unifiedAttackVersion &&
          request.save?.game?.unifiedAttackVersion &&
          !fs.existsSync(attackBackup)
        ) {
          atomicWrite(attackBackup, previous);
        }
        atomicWrite(this.backup, previous);
      }
      atomicWrite(this.path, raw);
    }
    this.sequence = seq;
    return [200, { ok: true }];
  }
}

const installationId = crypto.createHash('sha256').update(ROOT).digest('hex');
const store = new SaveStore(SAVE_DIR);
const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: LIMIT }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.get('/__penpen_instance', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-PenPen-Save', '1');
  res.json({
    service: 'PenPen RPG',
    protocol: 1,
    installation: installationId,
  });
});

app.get('/__penpen_save', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-PenPen-Save', '1');
  try {
    res.json(store.begin());
  } catch (err) {
    console.error('Cannot read save:', err);
    res.status(500).json({
      error: 'Cannot read savefile. Check the server console; the existing file was not changed.',
    });
  }
});

app.post('/__penpen_save', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-PenPen-Save', '1');
  try {
    const [status, value] = store.write(req.body);
    res.status(status).json(value);
  } catch (err) {
    console.error('Save rejected:', err);
    res.status(400).json({ error: 'Invalid save data; existing save preserved.' });
  }
});

const distIndex = path.join(DIST_DIR, 'index.html');
if (fs.existsSync(distIndex)) {
  app.use(
    express.static(DIST_DIR, {
      etag: true,
      lastModified: true,
      setHeaders: (res, filePath) => {
        const ext = path.extname(filePath).toLowerCase();
        if (['.webp', '.woff2', '.js', '.css'].includes(ext)) {
          res.setHeader('Cache-Control', 'no-cache');
        } else {
          res.setHeader('Cache-Control', 'no-store');
        }
      },
    })
  );
  app.use((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.sendFile(distIndex);
  });
} else {
  app.get('/', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    let saveSummary = null;
    try {
      const { save } = store.read();
      if (save?.game) {
        saveSummary = {
          level: save.game.level,
          stage: save.game.stage,
          line: save.game.line || 'NE',
          tuna: save.game.tuna ?? 0,
          pien: save.game.pien ?? 0,
          round: save.game.round,
          gearCount: Array.isArray(save.game.gear) ? save.game.gear.length : 0,
        };
      }
    } catch {
      saveSummary = null;
    }

    const summaryHtml = saveSummary
      ? `<div class="card">
          <h2>Local Save Snapshot</h2>
          <dl>
            <div><dt>Level</dt><dd>${saveSummary.level}</dd></div>
            <div><dt>Round</dt><dd>${saveSummary.round}</dd></div>
            <div><dt>Stage / Line</dt><dd>${saveSummary.stage} (${saveSummary.line})</dd></div>
            <div><dt>Tuna / Pien</dt><dd>${saveSummary.tuna} / ${saveSummary.pien}</dd></div>
            <div><dt>Equipment Items</dt><dd>${saveSummary.gearCount}</dd></div>
          </dl>
        </div>`
      : '';

    res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>PenPen RPG v29 — Local Save Server</title>
  <style>
    :root { color-scheme: dark; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: system-ui, -apple-system, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      display: grid;
      place-items: center;
      padding: 24px;
    }
    main {
      max-width: 640px;
      width: 100%;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 28px;
      box-sizing: border-box;
    }
    h1 { margin: 0 0 8px; font-size: 1.5rem; color: #f8fafc; }
    h2 { margin: 0 0 12px; font-size: 1.05rem; color: #cbd5e1; }
    p { line-height: 1.6; color: #cbd5e1; margin: 0 0 16px; }
    code {
      background: #0f172a;
      padding: 2px 6px;
      border-radius: 4px;
      color: #38bdf8;
      font-size: 0.9em;
    }
    .card {
      background: #0f172a;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 16px;
      margin-top: 16px;
    }
    dl {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 12px;
      margin: 0;
    }
    dt { font-size: 0.78rem; color: #94a3b8; text-transform: uppercase; }
    dd { margin: 4px 0 0; font-size: 1.05rem; font-weight: 600; color: #f8fafc; }
  </style>
</head>
<body>
  <main>
    <h1>PenPen RPG v29</h1>
    <p>
      The server is running on port ${PORT} and the save API (<code>/__penpen_save</code>,
      <code>/__penpen_instance</code>) is active.
    </p>
    <p>
      The <code>dist/</code> game bundle (<code>dist/index.html</code>, JS modules, and WebP assets
      listed in <code>docs/MANIFEST_v29.json</code>) is not present in this repository import. Add the
      <code>dist/</code> folder from the complete PenPen RPG v29 release to play the game here.
    </p>
    ${summaryHtml}
  </main>
</body>
</html>`);
  });
}

app.listen(PORT, HOST, () => {
  console.log(`PenPen RPG server listening on http://${HOST}:${PORT}`);
});
