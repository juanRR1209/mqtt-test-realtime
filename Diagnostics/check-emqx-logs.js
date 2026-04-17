const { execSync } = require('child_process');

console.log('\n🔍 Diagnóstico de EMQX\n');
console.log('═══════════════════════════════════════════════════════════\n');

// Obtener logs recientes de EMQX
console.log('📋 Últimos 50 líneas del log de EMQX:\n');

try {
  const logs = execSync('docker logs --tail 50 emqx', { encoding: 'utf-8' });
  console.log(logs);
} catch (err) {
  console.log(`❌ Error al obtener logs: ${err.message}`);
}

console.log('\n═══════════════════════════════════════════════════════════\n');

// Verificar estado del contenedor
console.log('📊 Estado del contenedor EMQX:\n');
try {
  const status = execSync('docker inspect emqx --format "{{.State.Status}}"', { encoding: 'utf-8' });
  console.log(`Estado: ${status.trim()}`);
} catch (err) {
  console.log(`Error: ${err.message}`);
}

// Verificar puerto expuesto
console.log('\n📡 Puertos expuestos:\n');
try {
  const ports = execSync('docker inspect emqx --format "{{range $p, $conf := .NetworkSettings.Ports}}{{$p}} -> {{range $conf}}{{.HostIp}}:{{.HostPort}}{{end}} {{end}}"', { encoding: 'utf-8' });
  console.log(ports.trim());
} catch (err) {
  console.log(`Error: ${err.message}`);
}

console.log('\n═══════════════════════════════════════════════════════════\n');
