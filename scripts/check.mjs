import assert from 'node:assert/strict';
import { checkSkills, readFiles, root, sha256, skills } from './skills.mjs';

const endpoint = 'https://mcp.wealthagent.ca';
const icon = 'assets/wealthagent-icon.png';
const inventory = ['README.md', icon, ...skills].sort();

export function check(directory = root) {
  const files = readFiles(directory, inventory);
  assert.deepEqual([...files.keys()].sort(), inventory, 'Incomplete source');
  assert.equal(sha256(files.get(icon)), '7adbe267ce7f08a03bdb1b0d6d60029d9071ab0f4bfddb8e80a8bb3ac5893a35', 'Unexpected icon');
  checkSkills(files);
  const guide = files.get('README.md').toString('utf8');
  // The public listing starts with the description and ends before the support links.
  const listing = guide.match(/^\*\*Retirement [\s\S]*?(?=^## Privacy and support$)/m)?.[0];
  assert(listing && /^## Example requests$/m.test(listing), 'Missing or misplaced Muse listing sections');
  const text = guide.replace(/\s+/g, ' ');
  assert([endpoint, 'Plus', 'Premium', 'living in Canada who have reached', 'Connections', 'read-only',
    'https://wealthagent.ca/privacy-policy/', 'https://wealthagent.ca/en-ca/contact/'].every(term => text.includes(term)),
    'Missing public access or privacy information');
  for (const [name, bytes] of files) {
    if (name === icon) continue;
    assert(!/-----BEGIN .*PRIVATE KEY-----|\bBearer\s+\S+|\b(?:client[_-]?id|client_secret|access_token|refresh_token|password|api_key)["']?\s*[:=]\s*\S+|offline_access|\breview[_-]|\/review\//i.test(bytes.toString()),
      'Private settings or credentials in ' + name);
  }
}

if (import.meta.main) {
  check();
  console.log('Verified public Muse source and seven workflows.');
}
