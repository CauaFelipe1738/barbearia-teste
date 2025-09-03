//Define o nome do cache para aplicação
const CACHE_NAME = 'barbearia-premium-v1';

//Lista de url para serem cacheadas
//Inclui recursos essenciais para funcionamento off-line
const urlsToCache = ['/',
    '/index.html',
    '/script.js',
    'https://cdn.tailwindcss.com',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css'
];

//install é acionado quando Service Worker é instalado
//Usado para cachear os recursos de aplicação
self.addEventListener('install', event =>{
    //Espera a Promise resolver e garante que a instalação não termine antes do cache ser populado completamente
    event.waitUntil(
        caches.open(CACHE_NAME) //Abre o cache com nome definido
        .then(cache => {
            console.log('Cache opened');
            return cache.addAll(urlsToCache);
        })
    )
});

//fetch é realizado a cada requisição feita pela página
//Permite interceptar a requisição e servir resposta do cache se disponível.
self.addEventListener('fetch', event => {
    //intercepta a requisição e fornece a resposta
    event.respondWith(
        caches.match(event.request)//Procura pela resposta no cache
        .then(response => {return response || fetch(event.request);})//Se a resposta existar, exibe, senão requisita a rede
    )
});

//Limpa caches antigos
self.addEventListener('active', event =>{
    event.waitUntil(
        caches.keys().then(cacheName => {
            //Promise.all aguarda até todas as caches serem deletadas
            return Promise.all(cacheNames.map(cacheName => {
                //Se o cache não for o atual, ele é excluido
                if (cacheName !== CACHE_NAME){
                    console.log('Deleting old cache: ', cacheName);
                    return caches.delete(cacheName);
                }
            }));
        })
    );
});

self.addEventListener('sync', event => {
    if(event.tag === 'background-sync'){
        event.waitUntil(doBackgroundSync());
    }
});

//Função para executar a sincronização em segundo plano
function doBackgroundSync(){
    //Aqui seria implementada a lógica para sincronizar os dados
    console.log('Background sync triggered');
    return Promise.resolve();
}

//É acionado quando o servidor faz um push
self.addEventListener('push', event => {
    //opção para notificação
    const options = {
        body: event.data ? event.data.text() : 'Nova notifcação da Barbearia Premium',
        icon: '/icon-192x192.png',
        badge: '/badge-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'Ver agendamento',
                icon: '/check-icon.png'
            },
            {
                action: 'close',
                title: 'Fechar',
                icon: '/close-icon.png'
            }
        ]
    };

    //exibe a notificação
    event.waitUntil(self.ServiceWorkerRegistration.showNotification('Barbearia Premium'), options);
});

self.addEventListener('notificationclick', event=>{
    //Fecha a notificação
    event.notification.close();

    //Se a ação for 'explore', abre a aplicação
    if(event.action === 'explore'){
        event.waitUntil(clients.openWindow('/'));
    }
})