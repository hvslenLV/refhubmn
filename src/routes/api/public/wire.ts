import {createFileRoute} from '@tanstack/react-router';
// Webhook payload is untrusted: we only take the intent id and re-read its status from Wire with our secret key.
export const Route=createFileRoute('/api/public/wire')({server:{handlers:{POST:async({request})=>{try{const b=await request.json() as {data?:{id?:string}};const id=b?.data?.id;if(id){const{settleIntent}=await import('@/lib/wire.server');await settleIntent(id);}}catch{}return new Response('ok');}}}});
