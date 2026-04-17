const mqtt = require('mqtt');
const client = mqtt.connect('mqtt://emqx:1883', { clientId: 'docker-sub-' + Date.now() });
let count = 0;
client.on('connect', () => console.log('✓ Docker escuchando...'));
client.on('message', (t, m) => { 
  count++; 
  console.log('[Docker] Msg ' + count + ': ' + m.toString()); 
});
client.subscribe('test/host-to-docker');
setTimeout(() => { 
  console.log(`[Docker] Fin de suscripción. Total mensajes recibidos: ${count}`);
  client.end(); 
  process.exit(0); 
}, 15000);
