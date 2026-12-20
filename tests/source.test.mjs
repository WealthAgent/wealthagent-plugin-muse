import assert from 'node:assert/strict';
import { appendFileSync, cpSync, mkdtempDisposableSync, readFileSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { check } from '../scripts/check.mjs';
import { root, skills, verifyExport } from '../scripts/skills.mjs';

test('keeps the example requests inside the Muse listing', () => {
  using copy = mkdtempDisposableSync(path.join(tmpdir(), 'muse-listing-'));
  cpSync(root, copy.path, { recursive: true });
  const file = path.join(copy.path, 'README.md');
  const guide = readFileSync(file, 'utf8');
  writeFileSync(file, guide.replace('/en-ca/contact/', '/contact/'));
  assert.throws(() => check(copy.path), /access or privacy/);
  for (const changed of [
    guide.replace('**Retirement ', '**Saved retirement '),
    guide.replace('## Example requests', '## Examples'),
    guide.replace('## Privacy and support', '## Privacy'),
    guide.replace('## Example requests', '## Privacy and support\n\n## Example requests'),
  ]) {
    writeFileSync(file, changed);
    assert.throws(() => check(copy.path), /Muse listing/);
  }
});

test('requires one example section with four distinct requests', () => {
  using copy = mkdtempDisposableSync(path.join(tmpdir(), 'muse-examples-'));
  cpSync(root, copy.path, { recursive: true });
  const file = path.join(copy.path, 'README.md');
  const guide = readFileSync(file, 'utf8');
  const replace = body => guide.replace(/^(## Example requests\r?\n)[\s\S]*?(?=^## Privacy and support$)/m,
    (_, heading) => heading + '\n' + body.join('\n') + '\n\n');
  const requests = ['- Review income.', '- Explain taxes.', '- Compare scenarios.', '- Show expenses.'];
  const valid = replace(requests);
  writeFileSync(file, valid);
  check(copy.path);

  for (const invalid of [
    [], requests.slice(1), [...requests, '- Review withdrawals.'],
    ['-   ', ...requests.slice(1)], ['Review income.', ...requests.slice(1)],
    ['- Explain    taxes. ', ...requests.slice(1)],
    ['## Example requests', ...requests],
  ]) {
    writeFileSync(file, replace(invalid));
    assert.throws(() => check(copy.path), /Muse (listing|example)/);
  }
});

test('rejects private files, credentials and unreviewed workflows', () => {
  using copy = mkdtempDisposableSync(path.join(tmpdir(), 'public-source-'));
  cpSync(root, copy.path, { recursive: true });
  check(copy.path);
  const file = path.join(copy.path, 'review.md');
  writeFileSync(file, 'private');
  assert.throws(() => check(copy.path), /Unexpected file/);
  unlinkSync(file);
  assert.throws(() => verifyExport(copy.path, Buffer.from('{}'), true), /Unreviewed/);
  appendFileSync(path.join(copy.path, 'README.md'), 'client_secret: example');
  assert.throws(() => check(copy.path), /credentials/);
  appendFileSync(path.join(copy.path, skills[0]), 'changed');
  assert.throws(() => check(copy.path), /differ/);
});

test('rejects linked files and unapproved connection settings', () => {
  using copy = mkdtempDisposableSync(path.join(tmpdir(), 'public-source-'));
  cpSync(root, copy.path, { recursive: true });
  const config = path.join(copy.path, 'mcp.json');
  writeFileSync(config, '{"mcpServers":{"wealthagent":{"url":"https://example.invalid"}}}');
  assert.throws(() => check(copy.path), /Unexpected file/);
  unlinkSync(config);
  const file = path.join(copy.path, skills[0]);
  unlinkSync(file);
  symlinkSync(path.join(root, skills[0]), file);
  assert.throws(() => check(copy.path), /regular file/);
});
