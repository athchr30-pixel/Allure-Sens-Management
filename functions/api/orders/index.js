import {json,fail,currentUser,uid} from '../_lib.js';
export async function onRequestGet({request,env}){
 const user=await currentUser(request,env); if(!user) return fail('Connexion requise.',401);
 const rows=await env.DB.prepare(`SELECT o.id,o.product_id,o.buyer_id,o.seller_id,o.quantity,o.status,o.created_at,p.name,p.image_data,p.selling_price,p.selling_currency,b.email AS buyer_email,s.email AS seller_email FROM orders o JOIN products p ON p.id=o.product_id JOIN users b ON b.id=o.buyer_id JOIN users s ON s.id=o.seller_id WHERE o.buyer_id=? OR o.seller_id=? ORDER BY o.created_at DESC`).bind(user.id,user.id).all();
 return json({orders:rows.results||[]});
}
export async function onRequestPost({request,env}){
 const user=await currentUser(request,env); if(!user) return fail('Connecte-toi pour commander.',401);
 const b=await request.json().catch(()=>null); if(!b) return fail('Données invalides.');
 const p=await env.DB.prepare('SELECT id,owner_id,is_published FROM products WHERE id=?').bind(String(b.product_id||'')).first();
 if(!p||!p.is_published) return fail('Cet article n’est plus disponible.',404); if(p.owner_id===user.id) return fail('Tu ne peux pas commander ton propre article.');
 const qty=Number(b.quantity||1); if(!Number.isInteger(qty)||qty<1||qty>10000) return fail('Quantité invalide.');
 const id=uid(); await env.DB.prepare('INSERT INTO orders(id,product_id,buyer_id,seller_id,quantity) VALUES(?,?,?,?,?)').bind(id,p.id,user.id,p.owner_id,qty).run();
 return json({ok:true,id},201);
}
