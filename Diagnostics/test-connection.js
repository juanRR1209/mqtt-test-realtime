const mqtt = require('mqtt');

console.log('🔍 Iniciando prueba de conectividad MQTT...\n');

// Intenta conectarse desde la máquina local (127.0.0.1)
const BROKER_LOCAL = 'mqtt://127.0.0.1:1883';
const BROKER_INTERNAL = 'mqtt://emqx:1883';

async function testConnection(brokerUrl, name) {
  return new Promise((resolve) => {
    console.log(`⏳ Intentando conectar a: ${name}`);
    console.log(`   URL: ${brokerUrl}`);
    
    const timeout = setTimeout(() => {
      console.log(`❌ TIMEOUT - No se pudo conectar a ${name} (después de 5s)\n`);
      resolve(false);
    }, 5000);

    const client = mqtt.connect(brokerUrl, {
      clientId: `test-${Date.now()}`,
      protocolVersion: 5,
      reconnectPeriod: 0 // No intentar reconexión
    });

    client.on('connect', () => {
      clearTimeout(timeout);
      console.log(`✅ CONEXIÓN EXITOSA a ${name}`);
      console.log(`   Versión del protocolo: 5\n`);
      client.end();
      resolve(true);
    });

    client.on('error', (err) => {
      clearTimeout(timeout);
      console.log(`❌ ERROR en ${name}:`);
      console.log(`   ${err.message}\n`);
      resolve(false);
    });
  });
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════\n');
  
  // Test 1: Conectar desde máquina local
  console.log('📡 TEST 1: Conexión desde máquina Windows (127.0.0.1)\n');
  const localOk = await testConnection(BROKER_LOCAL, 'localhost');
  
  // Test 2: Conectar como si fuera desde Docker (para referencia)
  console.log('📡 TEST 2: Conexión desde contenedor Docker (emqx)\n');
  const internalOk = await testConnection(BROKER_INTERNAL, 'contenedor');
  
  console.log('═══════════════════════════════════════════════════════════\n');
  console.log('📊 RESULTADOS:\n');
  
  if (localOk) {
    console.log('✅ Puedes conectarte desde tu máquina Windows');
    console.log('   Usa: mqtt://127.0.0.1:1883 o mqtt://localhost:1883\n');
  } else {
    console.log('❌ NO PUEDES conectarte desde tu máquina Windows');
    console.log('   Soluciones posibles:');
    console.log('   1. Abre el Firewall de Windows para el puerto 1883');
    console.log('   2. Verifica que Docker Desktop está corriendo');
    console.log('   3. Intenta con tu IP local (ejemplo: mqtt://192.168.x.x:1883)\n');
  }
  
  if (internalOk) {
    console.log('✅ El broker EMQX está funcionando dentro de Docker');
  } else {
    console.log('❌ El broker EMQX no está disponible');
    console.log('   Verifica: docker-compose up -d\n');
  }
  
  process.exit(localOk ? 0 : 1);
}

main();
