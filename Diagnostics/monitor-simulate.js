const mqtt = require('mqtt');

const BROKER = 'mqtt://127.0.0.1:1883';

console.log(`\n🔬 MONITOREO EXHAUSTIVO - Tópicos específicos del simulate\n`);
console.log('═══════════════════════════════════════════════════════════\n');

const client = mqtt.connect(BROKER, {
  clientId: `monitor-simulate-${Date.now()}`,
  protocolVersion: 5,
  clean: false,  // Usa sesión persistente para obtener mensajes retenidos
  reconnectPeriod: 3000
});

let messageCount = 0;
const messagesByTopic = {};

client.on('connect', () => {
  console.log('✅ Conectado al broker MQTT\n');
  console.log('📡 Suscribiendo a tópicos específicos del simulate...\n');
  
  // Suscribirse a los tópicos exactos que usa simulate
  const topics = [
    'store-last-message/#',    // Mensajes de telemetría del simulate
    'message-drop-test/#',     // Mensajes de prueba
    'message-drop-test/expiry/#'  // Mensajes con expiración
  ];
  
  topics.forEach(topic => {
    client.subscribe(topic, { qos: 2 }, (err) => {
      if (err) {
        console.log(`❌ Error suscribiendo a "${topic}": ${err.message}`);
      } else {
        console.log(`✅ Suscrito a: ${topic}`);
      }
    });
  });
  
  console.log('\n─────────────────────────────────────────────────────────\n');
  console.log('Esperando mensajes del simulate...\n');
  
  // Mostrar estadísticas cada 10 segundos
  setInterval(() => {
    console.log(`\n📊 [${new Date().toLocaleTimeString('es-ES')}] Estadísticas:`);
    console.log(`   Total de mensajes: ${messageCount}`);
    Object.entries(messagesByTopic).forEach(([topic, count]) => {
      console.log(`   - ${topic}: ${count} mensajes`);
    });
  }, 10000);
});

client.on('message', (topic, message) => {
  messageCount++;
  messagesByTopic[topic] = (messagesByTopic[topic] || 0) + 1;
  
  let payload;
  try {
    payload = JSON.parse(message.toString());
  } catch (e) {
    payload = message.toString().substring(0, 100); // Primeros 100 caracteres
  }
  
  const timestamp = new Date().toLocaleTimeString('es-ES');
  
  console.log(`[${timestamp}] 📨 MENSAJE #${messageCount}`);
  console.log(`  📌 Tópico: ${topic}`);
  
  if (typeof payload === 'object') {
    console.log(`  📤 Payload:`);
    Object.entries(payload).forEach(([key, value]) => {
      console.log(`     - ${key}: ${value}`);
    });
  } else {
    console.log(`  📤 Payload: ${payload}`);
  }
  
  console.log('');
});

client.on('error', (err) => {
  console.log(`\n❌ Error de conexión: ${err.message}\n`);
});

client.on('offline', () => {
  console.log('\n⚠️  Desconectado del broker\n');
});

process.on('SIGINT', () => {
  console.log('\n\n═══════════════════════════════════════════════════════════');
  console.log(`📊 RESUMEN FINAL`);
  console.log(`✅ Total de mensajes recibidos: ${messageCount}`);
  console.log(`\n📈 Mensajes por tópico:`);
  Object.entries(messagesByTopic).forEach(([topic, count]) => {
    console.log(`   - ${topic}: ${count}`);
  });
  
  if (messageCount === 0) {
    console.log('\n❌ NO SE RECIBIERON MENSAJES');
    console.log('\nPosibles causas:');
    console.log('1. El simulate no está activo o no está publicando');
    console.log('2. Las ACL están bloqueando las suscripciones');
    console.log('3. Hay un problema de conectividad entre Docker y la máquina host');
  }
  
  client.end();
  process.exit(0);
});
