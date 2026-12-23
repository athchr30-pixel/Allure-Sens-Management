const enc = new TextEncoder();
export const json = (data, status=200, headers={}) => new Response(JSON.stringify(data), {status, headers:{'content-type':'application/json; charset=utf-8', ...headers}});
export const fail = (message, status=400) => json({error:message}, status);
export const uid = () => crypto.randomUUID();
async function digest(value) { const b=await crypto.subtle.digest('SHA-256', enc.encode(value)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
export async function hashPassword(password, salt) {
  const key=await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:180000,hash:'SHA-256'},key,256);
  return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export async function currentUser(request, env) {
  const cookie=request.headers.get('Cookie')||'';
  const token=cookie.match(/(?:^|;\s*)as_session=([^;]+)/)?.[1];
  if(!token) return null;
  const tokenHash=await digest(decodeURIComponent(token));
  const row=await env.DB.prepare('SELECT u.id,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').bind(tokenHash,Date.now()).first();
  return row||null;
}
export async function requireUser(request,env){ const user=await currentUser(request,env); return user; }
export async function createSession(userId,env){
  const token=crypto.randomUUID()+crypto.randomUUID();
  const tokenHash=await digest(token);
  const expires=Date.now()+30*24*60*60*1000;
  await env.DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash,userId,expires).run();
  return `as_session=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=2592000`;
}
export const clearSession='as_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0';
export const categories=['Sacs','T-shirts et polos','Chemises','Casquettes','Robes','Body','Autre'];
export const brands=['Tommy Hilfiger','Michael Kors','Puma','Nike','Lacoste','Adidas','Guess','Calvin Klein','Ralph Lauren','Zara','Autre'];
export const currencies=['CAD','USD','EUR','FCFA'];
