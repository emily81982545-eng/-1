import {scryptSync,timingSafeEqual} from 'node:crypto';

export const config = {
  rateLimit: {action:'rate_limit', aggregateBy:['ip','domain'], windowSize:60, windowLimit:6}
};

export default async function authenticate(request) {
  const reply = status => new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('content-type') !== 'application/json') return reply(415);
  const data = await request.json().catch(()=>null);
  if (typeof data?.pin !== 'string' || !/^[0-9]{4}$/.test(data.pin)) return reply(401);
  const computed=scryptSync(data.pin,'6ac870a78dd5d8cc0b63e9e0f39bd1aa',32);
  const expected=Buffer.from('001e27bfcfb26e4a198f4312e6824b122d17f739898d4072251d018e2a85dfcf','hex');
  return reply(timingSafeEqual(computed,expected) ? 204 : 401);
}
