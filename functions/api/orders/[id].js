import {json,fail,currentUser} from '../_lib.js';
export async function onRequestPatch({request,env,params}){
 const user=await currentUser(request,env); if(!user) return fail('Connexion requise.',401);
 const b=await request.json().catch(()=>({})); const status=String(b.status||''); if(!['Acceptée','Refusée'].includes(status)) return fail('Statut invalide.');
 const r=await env.DB.prepare("UPDATE orders SET status=? WHERE id=? AND seller_id=? AND status='En attente'").bind(status,params.id,user.id).run();
 if(!r.meta?.changes) return fail('Commande introuvable ou déjà traitée.',404);
 return json({ok:true});
}
