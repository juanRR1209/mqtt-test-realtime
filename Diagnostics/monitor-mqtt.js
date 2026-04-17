const mqtt = require('mqtt');

const BROKER = 'mqtt://127.0.0.1:1883'; // Desde máquina local
// Cambia a 'mqtt://emqx:1883' si ejecutas esto dentro de Docker

console.log(`\n🚀 Monitor MQTT iniciado`);
console.log(`📍 Conectando a: ${BROKER}`);
console.log(`📡 Esperando mensajes en: #\n`);
console.log('═══════════════════════════════════════════════════════════\n');

const client = mqtt.connect(BROKER, {
  clientId: `monitor-${Date.now()}`,
  protocolVersion: 5,
  reconnectPeriod: 3000
});

let messageCount = 0;

client.on('connect', () => {
  console.log('✅ Conectado al broker MQTT\n');
  console.log('Esperando mensajes...\n');
  
  // Suscribirse a todos los tópicos
  client.subscribe('#', (err) => {
    if (err) {
      console.log(`❌ Error al suscribirse: ${err.message}`);
    }
  });
});

client.on('message', (topic, message) => {
  messageCount++;
  
  // Intenta parsear como JSON
  let payload;
  try {
    payload = JSON.parse(message.toString());
  } catch (e) {
    payload = message.toString();
  }
  
  const timestamp = new Date().toLocaleTimeString('es-ES');
  
  console.log(`[${timestamp}] (#${messageCount})`);
  console.log(`📌 Tópico: ${topic}`);
  console.log(`📤 Payload:`, payload);
  console.log('─────────────────────────────────────────────────────────\n');
});

client.on('error', (err) => {
  console.log(`\n❌ Error de conexión: ${err.message}`);
  console.log(`⏳ Intentando reconectar...\n`);
});

client.on('offline', () => {
  console.log('\n⚠️  Desconectado del broker\n');
});

client.on('reconnect', () => {
  console.log('🔄 Reconectando...\n');
});

// Ctrl+C para salir
process.on('SIGINT', () => {
  console.log('\n\n═══════════════════════════════════════════════════════════');
  console.log(`📊 Monitor finalizado`);
  console.log(`✅ Mensajes recibidos: ${messageCount}`);
  client.end();
  process.exit(0);
});
