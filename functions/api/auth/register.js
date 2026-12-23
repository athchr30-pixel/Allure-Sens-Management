import {json,fail,uid,hashPassword,createSession} from '../_lib.js';
export async function onRequestPost({request,env}){
  const body=await request.json().catch(()=>null); if(!body) return fail('Données invalides.');
  const email=String(body.email||'').trim().toLowerCase(), password=String(body.password||'');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Adresse courriel invalide.');
  if(password.length<8) return fail('Le mot de passe doit contenir au moins 8 caractères.');
  const id=uid(), salt=uid();
  try { await env.DB.prepare('INSERT INTO users(id,email,password_hash,password_salt) VALUES(?,?,?,?)').bind(id,email,await hashPassword(password,salt),salt).run(); }
  catch { return fail('Cette adresse courriel possède déjà un compte.',409); }
  return json({user:{id,email}},201,{'set-cookie':await createSession(id,env)});
}
