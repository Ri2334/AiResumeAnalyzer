const fs = require('fs');
const path = require('path');

// Load .env from project root if present
try {
  let envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) {
    envPath = path.join(__dirname, '..', 'backend', '.env');
  }
  if (fs.existsSync(envPath)) {
    const envText = fs.readFileSync(envPath, 'utf8');
    envText.split(/\r?\n/).forEach(line => {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m) {
        const key = m[1];
        let val = m[2] || '';
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        process.env[key] = val;
      }
    });
  }
} catch (e) {
  // ignore
}

(async () => {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1/models?key=' + process.env.GEMINI_API_KEY);
    const json = await res.json();
    console.log('STATUS', res.status);
    console.log(JSON.stringify(json, null, 2));
  } catch (err) {
    console.error('ERROR', err);
  }
})();
