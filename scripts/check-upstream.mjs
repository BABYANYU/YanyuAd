import {appendFile} from 'node:fs/promises';
import {download} from './pipeline.mjs';

const source = 'https://loonlab.103516.xyz/Plugin/';
let ready = true;
for (const file of ['plugins.all.json', 'plugins.json']) {
  try {
    await download(source + file, 3 * 1024 * 1024, 'Mozilla/5.0 YanyuAdSync/1.0');
  } catch (error) {
    if (![404, 410, 429].includes(error.status)) throw error;
    ready = false;
    const note = '上游目录 ' + file + ' 返回 HTTP ' + error.status + '。本次跳过发布，保留上次成功的模块和同步时间。';
    console.log('::warning::' + note);
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, note + '\n');
    break;
  }
}
if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, 'ready=' + ready + '\n');
