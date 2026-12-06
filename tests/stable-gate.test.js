import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('stable release is gated by deployed website verification',()=>{const y=read('.github/workflows/pages.yml');assert.ok(y.indexOf('run: npm run test:live')<y.indexOf('  publish-stable:'));assert.match(y,/needs: deploy/);assert.match(y,/--target "\$GITHUB_SHA"/);assert.match(y,/git ls-remote --tags origin refs\/tags\/v1\.0\.0/);assert.match(y,/sha256sum FramePhysics-1\.0\.0\.zip/);assert.match(y,/latest.*GITHUB_SHA/);});

test('live verification requires canonical root and exact file digests',()=>{const s=read('scripts/live-smoke.mjs');assert.match(s,/\['site root',new URL\(base\),indexHash\]/);assert.match(s,/actual===digest/);assert.doesNotMatch(s,/searchParams\.set\('verify'/);assert.match(s,/results\.some\(r=>!r\.ok\)/);assert.match(s,/live-smoke\.json/)});
