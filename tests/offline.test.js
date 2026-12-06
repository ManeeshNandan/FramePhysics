import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
const root=new URL('../site/',import.meta.url);
test('offline cache covers shipped modules and icons',()=>{const sw=readFileSync(new URL('sw.js',root),'utf8');const assets=JSON.parse(sw.match(/const ASSETS=(\[[^\n]+\]);/)[1]);for(const name of readdirSync(root))if(name.endsWith('.js')&&name!=='sw.js')assert.ok(assets.includes('./'+name),name);for(const asset of assets)assert.ok(existsSync(new URL(asset,root)),asset);const manifest=JSON.parse(readFileSync(new URL('manifest.webmanifest',root),'utf8'));for(const icon of manifest.icons)assert.ok(assets.includes(icon.src));assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./')});
