import {defineConfig} from '@playwright/test';
import {existsSync} from 'node:fs';
const localChrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
export default defineConfig({testDir:'./tests/browser',timeout:45000,workers:2,retries:0,reporter:'line',use:{baseURL:'http://localhost:4173',headless:true,launchOptions:{executablePath:process.env.CHROME_PATH||(existsSync(localChrome)?localChrome:undefined)}},webServer:{command:'npm start',url:'http://localhost:4173',reuseExistingServer:true}});
