import {json,fail,currentUser,uid,categories,brands,currencies} from '../_lib.js';
export async function onRequestGet({request,env}){
 const user=await currentUser(request,env); const url=new URL(request.url); const mine=url.searchParams.get('mine')==='1';
 if(mine && !user) return fail('Connexion requise.',401);
 const rows=mine ? await env.DB.prepare('SELECT p.*,u.email AS seller_email FROM products p JOIN users u ON u.id=p.owner_id WHERE p.owner_id=? ORDER BY p.created_at DESC').bind(user.id).all() : await env.DB.prepare('SELECT p.id,p.owner_id,p.name,p.brand,p.category,p.selling_price,p.selling_currency,p.quantity,p.image_data,p.created_at,u.email AS seller_email FROM products p JOIN users u ON u.id=p.owner_id WHERE p.is_published=1 ORDER BY p.created_at DESC').all();
 return json({products:rows.results||[]});
}
export async function onRequestPost({request,env}){
 const user=await currentUser(request,env); if(!user) return fail('Connecte-toi pour ajouter un article.',401);
 const b=await request.json().catch(()=>null); if(!b) return fail('Données invalides.');
 const name=String(b.name||'').trim(), brand=String(b.brand||'Autre'), category=String(b.category||'Autre');
 const qty=Number(b.quantity||1), image=typeof b.image_data==='string'?b.image_data:null;
 if(!name) return fail('Ajoute le nom de l’article.'); if(!categories.includes(category)||!brands.includes(brand)) return fail('Catégorie ou marque invalide.');
 if(!Number.isInteger(qty)||qty<1||qty>10000) return fail('Quantité invalide.'); if(image && (!image.startsWith('data:image/')||image.length>2500000)) return fail('Image trop volumineuse (maximum environ 1,8 Mo).');
 const id=uid();
 await env.DB.prepare('INSERT INTO products(id,owner_id,name,brand,category,purchase_price,purchase_currency,selling_price,selling_currency,quantity,image_data,is_published) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,user.id,name,brand,category,Number(b.purchase_price)||0,currencies.includes(b.purchase_currency)?b.purchase_currency:'CAD',Number(b.selling_price)||0,currencies.includes(b.selling_currency)?b.selling_currency:'CAD',qty,image, b.is_published?1:0).run();
 return json({ok:true,id},201);
}
