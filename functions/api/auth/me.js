import {json,currentUser} from '../_lib.js';
export async function onRequestGet({request,env}){return json({user:await currentUser(request,env)});}
