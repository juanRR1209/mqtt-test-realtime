const mqtt = require('mqtt');

const BROKER = 'mqtt://127.0.0.1:1883'; // Desde máquina local
// Cambia a 'mqtt://emqx:1883' si ejecutas esto dentro de Docker

const TEST_TOPIC = 'test/local-machine';

console.log(`\n🚀 Cliente MQTT de prueba`);
console.log(`📍 Conectando a: ${BROKER}`);
console.log(`📌 Tópico de envío: ${TEST_TOPIC}\n`);
console.log('═══════════════════════════════════════════════════════════\n');

const client = mqtt.connect(BROKER, {
  clientId: `test-publisher-${Date.now()}`,
  protocolVersion: 5,
  reconnectPeriod: 3000
});

client.on('connect', () => {
  console.log('✅ Conectado al broker MQTT\n');
  
  // Enviar mensaje de prueba cada 2 segundos
  let counter = 0;
  const interval = setInterval(() => {
    counter++;
    const message = {
      timestamp: new Date().toISOString(),
      message: `Mensaje de prueba #${counter}`,
      from: 'máquina local (Windows)',
      counter
    };
    
    client.publish(TEST_TOPIC, JSON.stringify(message), (err) => {
      if (err) {
        console.log(`❌ Error al publicar: ${err.message}`);
      } else {
        console.log(`✅ [${new Date().toLocaleTimeString('es-ES')}] Enviado: "${message.message}"`);
      }
    });
    
    if (counter >= 5) {
      clearInterval(interval);
      console.log('\n✅ Prueba completada. Desconectando...\n');
      setTimeout(() => {
        client.end();
        process.exit(0);
      }, 1000);
    }
  }, 2000);
});

client.on('error', (err) => {
  console.log(`\n❌ Error de conexión: ${err.message}`);
  console.log(`⏳ Verificando conectividad...\n`);
  setTimeout(() => {
    process.exit(1);
  }, 3000);
});

client.on('offline', () => {
  console.log('\n⚠️  Desconectado del broker\n');
});
