const { execSync } = require('child_process');

console.log('\n🔬 DIAGNÓSTICO DEL CONTENEDOR SIMULATE\n');
console.log('═══════════════════════════════════════════════════════════\n');

// 1. Verificar si el contenedor está corriendo
console.log('1️⃣  Estado del contenedor simulate:\n');
try {
  const status = execSync('docker inspect simulate --format "{{.State.Status}}"', { encoding: 'utf-8' });
  console.log(`   Estado: ${status.trim()}\n`);
} catch (err) {
  console.log(`   ❌ Error: ${err.message}\n`);
}

// 2. Ver los últimos logs del simulate
console.log('2️⃣  Últimos logs del contenedor simulate:\n');
try {
  const logs = execSync('docker logs --tail 30 simulate 2>&1', { encoding: 'utf-8' });
  console.log(logs);
} catch (err) {
  console.log(`   ❌ Error: ${err.message}\n`);
}

console.log('═══════════════════════════════════════════════════════════\n');

// 3. Verificar si hay procesos Node.js activos en el simulate
console.log('3️⃣  Procesos en el contenedor simulate:\n');
try {
  const procs = execSync('docker exec simulate ps aux', { encoding: 'utf-8' });
  console.log(procs);
} catch (err) {
  console.log(`   ❌ Error: ${err.message}\n`);
}

console.log('═══════════════════════════════════════════════════════════\n');

// 4. Verificar la estadística de MQTT en EMQX (conexiones, etc)
console.log('4️⃣  Estadísticas de conexión en EMQX:\n');
try {
  const stats = execSync('docker exec emqx emqx eval "emqx_metrics:get_agg_stats()."', { encoding: 'utf-8' });
  console.log(stats);
} catch (err) {
  console.log(`   ℹ️  No se pudo obtener estadísticas detalladas\n`);
}

console.log('═══════════════════════════════════════════════════════════\n');
