import {json,fail,currentUser} from '../_lib.js';
export async function onRequestPatch({request,env,params}){
 const user=await currentUser(request,env); if(!user) return fail('Connexion requise.',401);
 const b=await request.json().catch(()=>({}));
 const product=await env.DB.prepare('SELECT id FROM products WHERE id=? AND owner_id=?').bind(params.id,user.id).first(); if(!product) return fail('Article introuvable.',404);
 if(typeof b.is_published==='boolean') await env.DB.prepare('UPDATE products SET is_published=? WHERE id=? AND owner_id=?').bind(b.is_published?1:0,params.id,user.id).run();
 if(typeof b.name==='string') await env.DB.prepare('UPDATE products SET name=? WHERE id=? AND owner_id=?').bind(b.name.trim(),params.id,user.id).run();
 return json({ok:true});
}
export async function onRequestDelete({request,env,params}){
 const user=await currentUser(request,env); if(!user) return fail('Connexion requise.',401);
 const result=await env.DB.prepare('DELETE FROM products WHERE id=? AND owner_id=?').bind(params.id,user.id).run();
 return json({ok:!!result.meta?.changes});
}
