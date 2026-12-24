// Disposable localhost browser fixtures. Do not deploy.
import express from 'express';
import {localDB} from './account.local.mjs';
const {env,handler} = await localDB();
const app = express();
app.use((req,res,next)=>req.headers.host==='localhost:4190'?next():res.sendStatus(403));
app.use(express.json({limit:'128kb'}));
app.all('/api/account', async (req,res) => {
  if (req.headers.origin==='http://localhost:4190') req.headers.origin=env.SMD_ORIGIN;
  const json = res.json.bind(res);
  res.json = data => {
    if (!env.SMD_ADMIN_ID && data.user?.id) {
      env.SMD_ADMIN_ID=data.user.id;
      data.user.isAdmin=true;
    }
    return json(data);
  };
  await handler(req,res);
});
app.use(express.static('dist'));
app.listen(4190,'127.0.0.1',()=>console.log('http://localhost:4190'));
