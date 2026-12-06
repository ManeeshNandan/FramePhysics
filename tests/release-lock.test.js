import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('npm lock version and dev dependency match package',()=>{const p=JSON.parse(read('package.json')),l=JSON.parse(read('package-lock.json'));assert.equal(l.version,p.version);assert.equal(l.packages[''].version,p.version);assert.deepEqual(l.packages[''].devDependencies,p.devDependencies);for(const [name,entry] of Object.entries(l.packages)){if(!name)continue;assert.equal(entry.dev,true);assert.match(entry.integrity,/^sha512-/);assert.match(entry.resolved,/^https:\/\/registry\.npmjs\.org\//)}});
test('live release marker matches package',()=>{const p=JSON.parse(read('package.json'));assert.ok(read('site/index.html').includes('name="framephysics-version" content="'+p.version+'"'))});
