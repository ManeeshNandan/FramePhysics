import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./browser',timeout:90000,expect:{timeout:30000},workers:1,retries:0,
 reporter:[['list'],['json',{outputFile:'test-results/browser-report.json'}]],
 use:{baseURL:'http://127.0.0.1:8000',acceptDownloads:true,trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:{command:'python3 -m http.server 8000 --bind 127.0.0.1 --directory site',url:'http://127.0.0.1:8000',reuseExistingServer:false,timeout:30000},
 projects:[
  {name:'chromium',use:{browserName:'chromium',launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}}},
  {name:'firefox',use:{browserName:'firefox'}},
  {name:'webkit',use:{browserName:'webkit'}}
 ]
});
