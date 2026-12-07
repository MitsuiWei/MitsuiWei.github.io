
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = path.resolve(__dirname, '..');
const swSource = fs.readFileSync(path.join(base, 'toeic-cards/sw.js'), 'utf8');
const pageSource = fs.readFileSync(path.join(__dirname, 'cleanup.js'), 'utf8');
const origin = 'https://mitsuiwei.github.io';
const tick = () => new Promise(resolve => setImmediate(resolve));
async function workerTest(cacheFailure) {
 const events = {}, deleted = [], navigated = [];
 let claimed = 0, unregistered = 0, skipped = 0;
 const urls = [origin+'/toeic-cards/', origin+'/toeic-cards/?source=pwa', origin+'/toeic-cards-other/', origin+'/osaka-kyoto/', 'https://example.com/toeic-cards/'];
 const sandbox = {URL, Promise, caches:{keys:async()=>{if(cacheFailure) throw new Error('blocked'); return ['toeic-cards-v27','toeic-cards-v27-ext','trip-v1','homepage-v1'];},delete:async key=>deleted.push(key)}, self:{location:{origin},addEventListener:(name,fn)=>events[name]=fn,skipWaiting:async()=>skipped++,registration:{unregister:async()=>unregistered++},clients:{claim:async()=>claimed++,matchAll:async()=>urls.map(url=>({url,navigate:async target=>navigated.push([url,target])}))}}};
 vm.runInNewContext(swSource,sandbox);
 assert.equal(events.fetch, undefined, 'retired worker must not intercept any request');
 let pending;
 events.install({waitUntil:p=>pending=p}); await pending;
 events.activate({waitUntil:p=>pending=p}); await pending;
 assert.equal(skipped,1); assert.equal(claimed,1); assert.equal(unregistered,1);
 assert.deepEqual(deleted,cacheFailure?[]:['toeic-cards-v27','toeic-cards-v27-ext']);
 assert.deepEqual(navigated,urls.slice(0,2).map(url=>[url,origin+'/toeic-cache-reset/']));
}
async function recoveryPageTest() {
 const deleted=[], unregistered=[], reads=[];
 const status={textContent:''}, backup={hidden:true,addEventListener:()=>{}}, backupStatus={textContent:''};
 const names=['toeic-cards-v27','toeic-cards-v27-ext','trip-v1'];
 const scopes=[origin+'/toeic-cards/',origin+'/toeic-cards-other/',origin+'/osaka-kyoto/',origin+'/'];
 const sandbox={URL,Promise,location:{origin},window:{caches:{}},caches:{keys:async()=>names,delete:async key=>deleted.push(key)},navigator:{serviceWorker:{getRegistrations:async()=>scopes.map(scope=>({scope,unregister:async()=>unregistered.push(scope)}))}},localStorage:{getItem:key=>{reads.push(key);return '{"progress":"keep-me"}';},clear:()=>assert.fail('must preserve local progress'),removeItem:()=>assert.fail('must preserve local progress'),setItem:()=>assert.fail('must not rewrite local progress')},document:{getElementById:id=>({cleanupStatus:status,backupButton:backup,backupStatus})[id]}};
 vm.runInNewContext(pageSource,sandbox); await tick();
 assert.deepEqual(unregistered,[origin+'/toeic-cards/']);
 assert.deepEqual(deleted,['toeic-cards-v27','toeic-cards-v27-ext']);
 assert.deepEqual(reads,['toeic-cards-v1']);
 assert.equal(backup.hidden,false);
 assert.match(status.textContent,/學習紀錄已保留/);
}
(async()=>{await workerTest(false);await workerTest(true);await recoveryPageTest();console.log('PASS: only TOEIC asset caches and scoped worker retired; other sites and learning progress preserved');})().catch(error=>{console.error(error);process.exitCode=1;});
