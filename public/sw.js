'use strict';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{event.waitUntil(self.registration.showNotification('FA LEJA',{body:'Ke pranuar një mesazh të ri.',icon:'/icon.svg',badge:'/icon.svg',data:{url:'/'}}))});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});for(const client of clients){if(new URL(client.url).origin===self.location.origin&&'focus' in client)return client.focus()}return self.clients.openWindow('/')})())});
