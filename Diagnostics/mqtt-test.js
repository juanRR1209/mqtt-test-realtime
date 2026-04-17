const mqtt = require('mqtt');
const c = mqtt.connect('mqtt://emqx:1883', {clientId: 'test-' + Date.now()});
let count = 0;
c.on('connect', () => console.log('[Internal] Conectado'));
c.on('message', () => count++);
c.subscribe('store-last-message/#');
setTimeout(() => {
  console.log('[Internal] Mensajes recibidos en 15s: ' + count);
  c.end();
  process.exit(0);
}, 15000);
