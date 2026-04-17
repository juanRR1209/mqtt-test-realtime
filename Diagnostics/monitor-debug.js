const mqtt = require('mqtt');

const BROKER = 'mqtt://127.0.0.1:1883';

console.log(`\n🔍 Monitor MQTT MEJORADO - Con diagnóstico detallado`);
console.log(`📍 Conectando a: ${BROKER}`);
console.log('═══════════════════════════════════════════════════════════\n');

const client = mqtt.connect(BROKER, {
  clientId: `monitor-debug-${Date.now()}`,
  protocolVersion: 5,
  reconnectPeriod: 3000
});

let messageCount = 0;
let subscriptionErrors = [];

client.on('connect', () => {
  console.log('✅ Conectado al broker MQTT\n');
  console.log('📡 Intentando suscribirse a múltiples tópicos...\n');
  
  // Suscribirse a varios tópicos para diagnosticar
  const topics = [
    '#',                           // Todos los tópicos (excepto $SYS)
    'store-last-message/#',        // Tópicos del simulate
    'message-drop-test/#',         // Tópicos de prueba
    '$SYS/#'                        // Tópicos del sistema
  ];
  
  topics.forEach(topic => {
    client.subscribe(topic, (err) => {
      if (err) {
        console.log(`❌ Error al suscribirse a "${topic}": ${err.message}`);
        subscriptionErrors.push({ topic, error: err.message });
      } else {
        console.log(`✅ Suscrito a: ${topic}`);
      }
    });
  });
  
  console.log('\n─────────────────────────────────────────────────────────\n');
  console.log('Esperando mensajes...\n');
});

client.on('message', (topic, message) => {
  messageCount++;
  
  let payload;
  try {
    payload = JSON.parse(message.toString());
  } catch (e) {
    payload = message.toString();
  }
  
  const timestamp = new Date().toLocaleTimeString('es-ES');
  
  console.log(`[${timestamp}] 📨 MENSAJE #${messageCount}`);
  console.log(`  📌 Tópico: ${topic}`);
  console.log(`  📤 Payload:`, typeof payload === 'object' ? JSON.stringify(payload, null, 2) : payload);
  console.log('─────────────────────────────────────────────────────────\n');
});

client.on('error', (err) => {
  console.log(`\n❌ Error de conexión: ${err.message}\n`);
});

client.on('offline', () => {
  console.log('\n⚠️  Desconectado del broker\n');
});

client.on('reconnect', () => {
  console.log('🔄 Reconectando...\n');
});

// Mostrar resumen periódicamente
setInterval(() => {
  console.log(`\n📊 [ESTADO] Mensajes recibidos: ${messageCount} | Errores de suscripción: ${subscriptionErrors.length}`);
  if (subscriptionErrors.length > 0) {
    console.log('⚠️  Errores detectados:');
    subscriptionErrors.forEach(e => {
      console.log(`   - ${e.topic}: ${e.error}`);
    });
  }
  console.log('');
}, 30000);

// Ctrl+C para salir
process.on('SIGINT', () => {
  console.log('\n\n═══════════════════════════════════════════════════════════');
  console.log(`📊 RESUMEN FINAL`);
  console.log(`✅ Total de mensajes recibidos: ${messageCount}`);
  console.log(`⚠️  Errores de suscripción: ${subscriptionErrors.length}`);
  if (subscriptionErrors.length > 0) {
    console.log('\nErrores detectados:');
    subscriptionErrors.forEach(e => {
      console.log(`  - ${e.topic}: ${e.error}`);
    });
  }
  client.end();
  process.exit(0);
});
