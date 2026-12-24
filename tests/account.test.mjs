import test from 'node:test';
import assert from 'node:assert/strict';
import {localDB} from './account.local.mjs';
const {db,env,handler} = await localDB();
async function request(body,cookie='',extra={}) {
  const req = {
    method:body?'POST':'GET',body,
    headers:{cookie,origin:'https://localhost:4190',host:'localhost:4190','content-type':'application/json',...extra}
  };
  const response = {
    code:200, status(code){this.code=code;return this},
    setHeader(k,v){this[k]=v},json(data){this.data=data}
  };
  await handler(req,response);
  response.cookie=response['Set-Cookie']?.split(';')[0];
  return response;
}
const signup = {action:'signup',username:'tester',password:'local only testing'};
test('configuration, origin and input guards',async()=>{
  const origin=env.SMD_ORIGIN;
  delete env.SMD_ORIGIN;
  assert.equal((await request()).code,503);
  env.SMD_ORIGIN=origin;
  assert.equal((await request(signup,'',{origin:'https://example.com'})).code,403);
  assert.equal((await request(signup,'',{'content-type':'text/plain'})).code,415);
  assert.equal((await request({...signup,password:'short'})).code,400);
  assert.equal((await request({action:'users'})).code,401);
});
test('account, optimistic writes, privilege separation, revocation and logout',async()=>{
  const first = await request({...signup,isAdmin:true});
  assert.equal(first.code,200);
  assert.equal(first.data.user.isAdmin,false);
  assert.match(first['Set-Cookie'],/HttpOnly; Secure; SameSite=Lax/);
  assert.equal((await request({action:'users'},first.cookie)).code,403);
  const userId=first.data.user.id;
  const save={action:'bookmarks',userId,bookmarks:['source:1'],previous:[]};
  assert.equal((await request({...save,userId:'other'},first.cookie)).code,409);
  assert.equal((await request({...save,bookmarks:['other']},first.cookie)).code,400);
  assert.equal((await request(save,first.cookie)).code,200);
  assert.equal((await request(save,first.cookie)).code,409);
  const admin=await request({...signup,username:'owner'});
  env.SMD_ADMIN_ID=admin.data.user.id;
  const revoke={action:'revoke',id:userId,userId:env.SMD_ADMIN_ID};
  assert.equal((await request(revoke,first.cookie)).code,403);
  const list=await request(revoke,admin.cookie);
  assert.equal(list.data.users.length,2);
  assert.equal(list.data.users.find(u=>u.id===userId).sessionCount,0);
  assert.equal((await request(null,first.cookie)).data.user,null);
  const login={...signup,action:'login'};
  assert.equal((await request({...login,password:'another password'})).code,401);
  const again=await request(login);
  assert.deepEqual(again.data.bookmarks,save.bookmarks);
  assert.equal((await request({action:'logout',userId},again.cookie)).code,200);
  assert.equal((await request(null,again.cookie)).data.user,null);
  await db.exec("UPDATE smd_sessions SET expires_at=now(); UPDATE smd_limits SET hits=100");
  assert.equal((await request(null,admin.cookie)).data.user,null);
  assert.equal((await request(login)).code,429);
});
test.after(()=>db.close());
