import {json,fail,hashPassword,createSession} from '../_lib.js';
export async function onRequestPost({request,env}){
 const body=await request.json().catch(()=>null); if(!body) return fail('Données invalides.');
 const email=String(body.email||'').trim().toLowerCase(), password=String(body.password||'');
 const u=await env.DB.prepare('SELECT id,email,password_hash,password_salt FROM users WHERE email=?').bind(email).first();
 if(!u || await hashPassword(password,u.password_salt)!==u.password_hash) return fail('Courriel ou mot de passe incorrect.',401);
 return json({user:{id:u.id,email:u.email}},200,{'set-cookie':await createSession(u.id,env)});
}
