import {test} from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {renderPixels} from '../site/exposure.js';
test('SVG export has explicit dimensions outside comments',()=>{const source=readFileSync(new URL('../site/app.js',import.meta.url),'utf8');assert.match(source,/^ clone\.setAttribute\('width','720'\);clone\.setAttribute\('height','420'\);/m);assert.match(source,/drawImage\(im,0,0,temp\.width,temp\.height\)/)});
test('full preview histogram counts every opaque pixel',()=>{const n=720*420,data=new Uint8ClampedArray(n*4).fill(255);const stats=renderPixels(data,0,100);assert.equal(stats.count,n);for(const channel of stats.hist)assert.equal(channel.reduce((a,b)=>a+b,0),n)});
