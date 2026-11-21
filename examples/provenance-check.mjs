#!/usr/bin/env node
// Claude Code PreToolUse hook: no value leaves without its source.
//
// Cut down from the hook I used in the MEGA.dev course, so it stands alone.
// It treats these tool calls as sends:
//   - an MCP tool whose name matches PROVENANCE_TOOLS (a regex; for example "__claim|__submit").
//     Every leaf value in its input must have an entry in the provenance file.
//   - Bash: curl POSTs to a non-local host, gh issue and pr writes, gh repo create, and git push.
//     The hook cannot parse those bodies, so it shows every entry and asks.
// Other tool calls pass silently.
//
// The provenance file (PROVENANCE_FILE, default work/provenance.json in the project) holds:
//   { "values": [ { "field", "value" | "value_from", "contract", "source", "checked_against"? } ] }
//   contract:   the owner's own words for this field, quoted
//   source:     course-tool:<name> | page:<url> | file:<path> | student:<checkpoint> | derived:<script>
//   value_from: "<path>" (whole file, trimmed) or "<path.json>:<key.path>", relative to the file's folder.
//               Use it for secrets, so the value is never written in the provenance file.
//   checked_against: required for derived values: the owner's own view you compared it with.
//
// It denies the call when an entry is a guess (no recognised source), has no contract, is derived
// without checked_against, or when a sent value has no entry. Otherwise it asks the human, with each
// value and its source. Secret-looking fields and JWT-like values are masked in what it shows.
// Any internal error lets the call pass: the hook never breaks a session.
//
// Wire it in .claude/settings.json:
//   { "hooks": { "PreToolUse": [ { "hooks": [ { "type": "command",
//       "command": "node \"$CLAUDE_PROJECT_DIR/examples/provenance-check.mjs\"" } ] } ] } }
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, isAbsolute } from 'node:path';

const SOURCE = /^(course-tool|page|file|student|derived):\S/;
const SECRET = /ticket|receipt|cursor|token|nonce|key|secret|passw|signature|auth(?!or)|cookie/i;
const SECRET_VALUE = /eyJ[\w-]{8,}|[\w-]{16,}\.[\w-]{16,}\.[\w-]{8,}/;

let input = {};
try { input = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }
const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const provFile = process.env.PROVENANCE_FILE || 'work/provenance.json';
const provPath = isAbsolute(provFile) ? provFile : join(root, provFile);
const toolPattern = process.env.PROVENANCE_TOOLS ? new RegExp(process.env.PROVENANCE_TOOLS) : null;

try {
  const send = findSend(input.tool_name || '', input.tool_input || {});
  if (!send) process.exit(0);
  if (!existsSync(provPath)) deny(`${send.label} is a send, and ${provFile} does not exist. Record each value with its field, the owner's words for the field (contract) and its source, then show the table to the human.`);

  const entries = JSON.parse(readFileSync(provPath, 'utf8')).values || [];
  const problems = [];
  const resolved = entries.map((e, i) => {
    const name = e.field || `entry ${i + 1}`;
    if (!e.field) problems.push(`${name}: no field name`);
    if (!e.contract?.trim()) problems.push(`${name}: no contract. Quote the owner's words for this field`);
    if (!SOURCE.test(e.source || '')) problems.push(`${name}: source "${e.source || ''}" is a guess. Name the tool, page, file, checkpoint or script it came from`);
    if ((e.source || '').startsWith('derived:') && !e.checked_against?.trim()) problems.push(`${name}: derived by our own script, but not checked against the owner's own view (checked_against)`);
    let value;
    try { value = e.value_from ? readFrom(dirname(provPath), e.value_from) : e.value; } catch { problems.push(`${name}: cannot read value_from ${e.value_from}`); }
    if (value === undefined) problems.push(`${name}: no value or value_from`);
    return { ...e, resolved: value === undefined ? undefined : String(value) };
  });

  const known = new Set(resolved.map(e => e.resolved).filter(v => v !== undefined));
  for (const [path, v] of send.leaves) if (!known.has(String(v))) problems.push(`${path} = ${show(path, v)}: sent, but no entry has this value`);
  if (problems.length) deny(`Provenance check blocked ${send.label}:\n- ${problems.join('\n- ')}\nFix ${provFile}, then show the human each value with its source before you send again.`);

  const shown = send.leaves.length ? resolved.filter(e => send.leaves.some(([p, v]) => p === e.field || String(v) === e.resolved)) : resolved;
  const table = shown.map(e => `${e.field} = ${show(e.value_from || e.field, e.resolved)} ← ${e.source}${e.checked_against ? ` (checked: ${e.checked_against})` : ''}`);
  out({
    systemMessage: `Provenance check passed for ${send.label}: ${table.length} values. Check each one before you approve.`,
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: `${send.label}. Each value and its source:\n${table.join('\n')}` },
  });
} catch { process.exit(0); }

// What this tool call sends, as { label, leaves: [[path, value]] }, or null when it is not a send.
function findSend(tool, ti) {
  if (toolPattern && toolPattern.test(tool)) return { label: tool, leaves: leaves(ti, 'input') };
  if (tool !== 'Bash') return null;
  const cmd = ti.command || '';
  // Match only where a command starts, after heredoc bodies and quoted strings are removed,
  // so `echo "git push"` or a heredoc that mentions curl does not count.
  const bare = cmd
    .replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2\s*(\n|$)/g, '\n')
    .replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, "''");
  if (/(?:^|[;&|(\n])\s*curl\b[^;&|\n]*\s(?:-X\s*POST|--request\s+POST|-d|--data\S*|-F|--form\S*)\b/.test(bare) && !/localhost|127\.0\.0\.1/.test(cmd)) {
    return { label: 'curl POST', leaves: [] };
  }
  const write = bare.match(/(?:^|[;&|(\n]|\$\()\s*((?:gh\s+(?:issue|pr)\s+(?:create|edit|comment|close|reopen|merge)|gh\s+repo\s+create|git\s+(?:-C\s+\S+\s+)?push)\b[^;&|\n]*)/);
  if (write) return { label: write[1].trim().split(/\s+/).slice(0, 4).join(' '), leaves: [] };
  return null;
}

function leaves(v, path) {
  if (v === null || v === undefined) return [];
  if (typeof v === 'object') return Object.entries(v).flatMap(([k, x]) => leaves(x, Array.isArray(v) ? `${path}[${k}]` : `${path}.${k}`));
  return typeof v === 'boolean' ? [] : [[path, v]];
}

function readFrom(dir, spec) {
  const m = spec.match(/^(.*?\.json):([\w.]+)$/);
  if (m) return m[2].split('.').reduce((o, k) => o?.[k], JSON.parse(readFileSync(join(dir, m[1]), 'utf8')));
  return readFileSync(join(dir, spec), 'utf8').trim();
}

function show(path, v) {
  const s = String(v);
  if (SECRET.test(path) || SECRET_VALUE.test(s)) return `<secret, ${s.length} chars>`;
  return s.length > 60 ? JSON.stringify(s.slice(0, 57) + '...') : JSON.stringify(s);
}

function deny(reason) {
  out({
    systemMessage: reason.split('\n')[0],
    hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason },
  });
}

function out(o) { process.stdout.write(JSON.stringify(o)); process.exit(0); }
