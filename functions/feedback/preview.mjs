import {mkdirSync} from 'node:fs';
import {feedbackServer} from './server.mjs';
process.umask(0o077);
const folder=new URL('../../.local/feedback/',import.meta.url);
mkdirSync(folder,{recursive:true,mode:0o700});
const server=feedbackServer({file:new URL('preview.sqlite',folder),secret:process.env.FEEDBACK_ADMIN_TOKEN});
server.listen(48723,'127.0.0.1',()=>console.log('仅本机预览 http://127.0.0.1:48723/  审核 http://127.0.0.1:48723/admin.html'));
