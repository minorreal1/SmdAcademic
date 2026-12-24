import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {accountHandler} from '../api/account.mjs';

export async function localDB() {
  const db = new PGlite();
  await db.exec(readFileSync(new URL('../ACCOUNT.md',import.meta.url),'utf8').split('```sql')[1].split('```')[0]);
  const env = {SMD_DATABASE_URL:'test-only', SMD_ORIGIN:'https://localhost:4190'};
  const sql = async (strings,...params) => {
    const query = strings.reduce((s,v,i)=>s+'$'+i+v);
    return (await db.query(query, params)).rows;
  };
  return {db,env,handler:accountHandler(()=>sql,env)};
}
