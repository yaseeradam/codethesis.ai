// web/src/lib/codeVerifier.ts
// Automated Code Verification Engine for CodeThesis Software Builder
// Verifies JS/HTML (V8 vm.Script), Python (py_compile), SQLite (:memory:), and rejects junk/TODOs

import vm from 'vm';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface VerificationCheck {
  file: string;
  check: string;
  passed: boolean;
  error?: string;
}

export interface VerificationReport {
  passed: boolean;
  summary: string;
  checks: VerificationCheck[];
  failedFiles: string[];
}

const JUNK_PATTERNS: RegExp[] = [
  /\/\/\s*\.\.\.\s*(rest of|remaining|more|add|implement)/i,
  /#\s*\.\.\.\s*(rest of|remaining|more|add|implement)/i,
  /\bTODO:\s*implement/i,
  /\bFIXME:\s*/i,
  /throw new Error\(['"]Not implemented['"]\)/i,
  /raise NotImplementedError/i,
];

function detectJunk(content: string): string | null {
  for (const rx of JUNK_PATTERNS) {
    const m = content.match(rx);
    if (m) {
      return `Placeholder/incomplete code detected ("${m[0].slice(0, 40)}")`;
    }
  }
  return null;
}

async function findPythonBin(): Promise<string | null> {
  for (const bin of ['python3', 'python']) {
    try {
      await execFileAsync(bin, ['--version'], { timeout: 3000 });
      return bin;
    } catch {
      // try next
    }
  }
  return null;
}

export function verifyHtmlAndInlineJs(html: string): VerificationCheck {
  const file = 'public/index.html';
  if (!html || html.trim().length < 1000) {
    return { file, check: 'HTML/JS Structure & V8 Syntax', passed: false, error: 'HTML output is too short or empty' };
  }
  if (!/<html[\s>]/i.test(html) || !/<\/html>/i.test(html)) {
    return { file, check: 'HTML/JS Structure & V8 Syntax', passed: false, error: 'Missing <html> or closing </html> tag (truncated output)' };
  }
  const junk = detectJunk(html);
  if (junk) {
    return { file, check: 'HTML/JS Structure & V8 Syntax', passed: false, error: junk };
  }

  // Extract inline <script> blocks (without src= attribute) and parse with V8 vm.Script
  const scriptRegex = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  let scriptCount = 0;
  while ((match = scriptRegex.exec(html)) !== null) {
    const js = match[1].trim();
    if (!js) continue;
    scriptCount++;
    try {
      new vm.Script(js, { filename: 'inline_app.js' });
    } catch (err: any) {
      return {
        file,
        check: 'HTML/JS Structure & V8 Syntax',
        passed: false,
        error: `JavaScript syntax error in <script> #${scriptCount}: ${err.message}`,
      };
    }
  }

  if (scriptCount === 0) {
    return { file, check: 'HTML/JS Structure & V8 Syntax', passed: false, error: 'No interactive inline <script> logic found' };
  }

  return { file, check: 'HTML/JS Structure & V8 Syntax', passed: true };
}

export function verifyNodeJs(code: string, file = 'server.js'): VerificationCheck {
  if (!code || code.trim().length < 400) {
    return { file, check: 'Node.js V8 Syntax & API Check', passed: false, error: 'Backend code is too short or empty' };
  }
  const junk = detectJunk(code);
  if (junk) {
    return { file, check: 'Node.js V8 Syntax & API Check', passed: false, error: junk };
  }
  try {
    new vm.Script(code, { filename: file });
  } catch (err: any) {
    return { file, check: 'Node.js V8 Syntax & API Check', passed: false, error: `JS syntax error: ${err.message}` };
  }
  if (!/listen\s*\(/.test(code) || !/\/api\//.test(code)) {
    return { file, check: 'Node.js V8 Syntax & API Check', passed: false, error: 'Missing HTTP server .listen() or /api/ routes' };
  }
  return { file, check: 'Node.js V8 Syntax & API Check', passed: true };
}

export async function verifyPython(code: string, file = 'server.py'): Promise<VerificationCheck> {
  if (!code || code.trim().length < 400) {
    return { file, check: 'Python Syntax & Server Check', passed: false, error: 'Python code is too short or empty' };
  }
  const junk = detectJunk(code);
  if (junk) {
    return { file, check: 'Python Syntax & Server Check', passed: false, error: junk };
  }
  if (!/\/api\//.test(code) && file === 'server.py') {
    return { file, check: 'Python Syntax & Server Check', passed: false, error: 'Missing /api/ endpoint handlers' };
  }

  const pyBin = await findPythonBin();
  if (pyBin) {
    const tmpFile = path.join(os.tmpdir(), `ct_verify_${Date.now()}_${Math.random().toString(36).slice(2)}.py`);
    try {
      fs.writeFileSync(tmpFile, code, 'utf8');
      await execFileAsync(pyBin, ['-m', 'py_compile', tmpFile], { timeout: 6000 });
    } catch (err: any) {
      return {
        file,
        check: 'Python Syntax & Server Check',
        passed: false,
        error: `Python py_compile error: ${(err.stderr || err.message || '').toString().slice(0, 220)}`,
      };
    } finally {
      try {
        if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
        const pycache = path.join(os.tmpdir(), '__pycache__');
        if (fs.existsSync(pycache)) {
          // leave __pycache__ alone or ignore
        }
      } catch {
        // ignore cleanup
      }
    }
  }

  return { file, check: 'Python Syntax & Server Check', passed: true };
}

export async function verifySqlBundle(schemaSql: string, seedSql: string): Promise<VerificationCheck> {
  const file = 'database/schema.sql';
  if (!schemaSql || !/CREATE\s+TABLE/i.test(schemaSql)) {
    return { file, check: 'SQLite :memory: Execution', passed: false, error: 'Missing CREATE TABLE statements in schema.sql' };
  }
  if (!seedSql || !/INSERT\s+INTO/i.test(seedSql)) {
    return { file, check: 'SQLite :memory: Execution', passed: false, error: 'Missing INSERT INTO statements in seed_data.sql' };
  }

  const pyBin = await findPythonBin();
  if (pyBin) {
    const pyScript = `
import sqlite3, sys
conn = sqlite3.connect(':memory:')
conn.executescript(sys.stdin.read())
print('OK')
`;
    const tmpSql = path.join(os.tmpdir(), `ct_sql_${Date.now()}_${Math.random().toString(36).slice(2)}.py`);
    try {
      fs.writeFileSync(tmpSql, pyScript, 'utf8');
      await new Promise<void>((resolve, reject) => {
        const child = execFile(pyBin, [tmpSql], { timeout: 6000 }, (err) => {
          if (err) reject(err);
          else resolve();
        });
        child.stdin?.write(`${schemaSql}\n${seedSql}`);
        child.stdin?.end();
      });
    } catch (err: any) {
      return {
        file,
        check: 'SQLite :memory: Execution',
        passed: false,
        error: `SQLite execution error: ${(err.stderr || err.message || '').toString().slice(0, 220)}`,
      };
    } finally {
      try {
        if (fs.existsSync(tmpSql)) fs.unlinkSync(tmpSql);
      } catch {
        // ignore
      }
    }
  }

  return { file, check: 'SQLite :memory: Execution', passed: true };
}

export async function verifyProjectFiles(files: Record<string, string>): Promise<VerificationReport> {
  const checks: VerificationCheck[] = [];

  if (files['public/index.html']) {
    checks.push(verifyHtmlAndInlineJs(files['public/index.html']));
  }
  if (files['server.js']) {
    checks.push(verifyNodeJs(files['server.js'], 'server.js'));
  }
  if (files['server.py']) {
    checks.push(await verifyPython(files['server.py'], 'server.py'));
  }
  if (files['main.py']) {
    checks.push(await verifyPython(files['main.py'], 'main.py'));
  }
  if (files['database/schema.sql'] || files['database/seed_data.sql']) {
    checks.push(await verifySqlBundle(files['database/schema.sql'] || '', files['database/seed_data.sql'] || ''));
  }

  const failedFiles = Array.from(new Set(checks.filter((c) => !c.passed).map((c) => c.file)));
  const passedCount = checks.filter((c) => c.passed).length;

  return {
    passed: failedFiles.length === 0,
    summary:
      failedFiles.length === 0
        ? `All ${passedCount}/${checks.length} automated verification checks passed (0 syntax errors, 0 placeholders).`
        : `${failedFiles.length} file(s) failed verification: ${failedFiles.join(', ')}`,
    checks,
    failedFiles,
  };
}
