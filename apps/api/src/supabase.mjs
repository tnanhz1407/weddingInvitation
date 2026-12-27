import {createClient} from '@supabase/supabase-js';
export function supabaseAdapter(url,key,publishable){
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const auth=createClient(url,publishable,{auth:{persistSession:false,autoRefreshToken:false}});
 const get=async p=>{const {data,error}=await p;if(error)throw new Error(error.message);return data;};
 return {
 verifyToken:async token=>{const {data,error}=await auth.auth.getUser(token);return error?null:data.user?.id;},
 store:{
  list:owner=>get(db.from('invitations').select('*').eq('owner_id',owner).order('created_at',{ascending:false})),
  create:record=>get(db.from('invitations').insert(record).select().single()),
  owned:(id,owner)=>get(db.from('invitations').select('*').eq('id',id).eq('owner_id',owner).maybeSingle()),
  update:(id,owner,patch)=>get(db.from('invitations').update(patch).eq('id',id).eq('owner_id',owner).select().maybeSingle()),
  public:slug=>get(db.from('invitations').select('*').eq('slug',slug).eq('status','published').maybeSingle()),
  addRsvp:record=>get(db.from('rsvps').insert(record).select().single()),
  rsvps:id=>get(db.from('rsvps').select('*').eq('invitation_id',id).order('created_at',{ascending:false}))
 }};
}
