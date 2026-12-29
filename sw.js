/* 알림만 맡아요. 화면 파일은 따로 저장하지 않아서 앱은 늘 새 버전으로 열려요 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let n={};try{n=e.data.json().notification||{}}catch{}
 e.waitUntil(self.registration.showNotification(n.title||'둘이가계부',{body:n.body||'',lang:'ko',icon:'icons/icon-192.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():self.clients.openWindow('./')))});
