'use client';
import {createClient} from '@supabase/supabase-js';
export const apiBase=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000';
export const authClient=process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY):null;
export async function token(){
 if(authClient){const {data}=await authClient.auth.getSession();return data.session?.access_token||null;}
 return window.localStorage.getItem('wedding_demo_token');
}
export async function request(path,{method='GET',body,required=false}={}){
 const access=required?await token():null;if(required&&!access)throw new Error('Vui lòng đăng nhập.');
 const res=await fetch(apiBase+path,{method,cache:'no-store',headers:{'Content-Type':'application/json',...(access?{Authorization:'Bearer '+access}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||'Không thể thực hiện yêu cầu. Vui lòng thử lại.');return data;
}
export async function logout(){if(authClient)await authClient.auth.signOut();else window.localStorage.removeItem('wedding_demo_token');}
