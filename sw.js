const prefix='yabb-'+self.registration.scope+'-'
const version=prefix+'yabb-8cfb36da3c2f'
const files=['./','./index.html','./manifest.webmanifest','./style.css','./main.js',
  ...['icon-192','icon_fullsize','barn','grass','skybg','plane_red','plane_blue','smoke','pilot','parachute','Bullet','explosion','Smoke and Fire'].map(x=>'./art/'+x+'.png'),
  ...['awake.mp3','Thrust Sequence.mp3','shot.ogg','hit_ground.ogg','hit_plane.ogg','explosion.ogg'].map(x=>'./audio/'+x)]
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // Revalidate assets even when the previous Pages response is still fresh.
  const cache=await caches.open(version)
  await cache.addAll(files.map(file=>new Request(file,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(prefix) && key!==version) await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  const req=e.request
  if(req.method!=='GET'|| new URL(req.url).origin!==location.origin)return
  e.respondWith((async()=>{
    const cache=await caches.open(version)
    const result=await cache.match(req.mode==='navigate'?'./':req)
    if(!result)return fetch(req)
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'')
    if(!range)return result
    const blob=await result.blob(),start=Number(range[1]),end=Math.min(blob.size-1,Number(range[2]||Infinity))
    if(start>end)return new Response(null,{status:416})
    return new Response(blob.slice(start,end+1),{status:206,headers:{
      'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
      'Content-Range':'bytes '+start+'-'+end+'/'+blob.size
    }})
  })())
})
