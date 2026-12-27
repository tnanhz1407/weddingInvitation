import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp, demoStore} from '../src/app.mjs';
const input={template:'garden',bride:'Mai',groom:'An',date:'2027-03-21',time:'11:00',venue:'Hà Nội',address:'Số 1 Đào Duy Anh',message:'Thân mời bạn!'};
test('invitation lifecycle, access isolation, published public detail and RSVP', async()=>{
 const app=createApp({store:demoStore(),demo:true,origin:'http://localhost:3000'});
 const server=app.listen(0); const url=`http://127.0.0.1:${server.address().port}`;
 const req=(path,method='GET',body,token)=>fetch(url+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});
 try {
 const token1=(await (await req('/auth/demo','POST',{})).json()).token;
 const token2=(await (await req('/auth/demo','POST',{})).json()).token;
 assert.equal((await req('/invitations','POST',input)).status,401);
 assert.equal((await req('/invitations','POST',{...input,bride:''},token1)).status,400);
 const created=await req('/invitations','POST',input,token1); assert.equal(created.status,201); const card=await created.json();
 assert.equal(card.status,'draft'); assert.equal((await req('/public/'+card.slug)).status,404);
 assert.equal((await req('/invitations/'+card.id,'PATCH',{...input,template:'rose'},token2)).status,404);
 const edited=await (await req('/invitations/'+card.id,'PATCH',{...input,template:'rose'},token1)).json(); assert.equal(edited.template,'rose'); assert.equal(edited.bride,'Mai');
 assert.equal((await req('/invitations/'+card.id+'/publish','POST',{},token1)).status,200);
 const publicCard=await (await req('/public/'+card.slug)).json(); assert.equal(publicCard.groom,'An'); assert.equal('owner_id' in publicCard,false);
 assert.equal((await req('/public/'+card.slug+'/rsvp','POST',{name:'Guest',attendance:'yes',count:2,message:'Chúc mừng!'})).status,201);
 assert.equal((await req('/invitations/'+card.id+'/rsvps','GET',undefined,token2)).status,404);
 const rsvps=await (await req('/invitations/'+card.id+'/rsvps','GET',undefined,token1)).json(); assert.equal(rsvps[0].name,'Guest');
 assert.equal((await req('/invitations/'+card.id+'/unpublish','POST',{},token1)).status,200); assert.equal((await req('/public/'+card.slug)).status,404);
 } finally {await new Promise(resolve=>server.close(resolve));}
});
