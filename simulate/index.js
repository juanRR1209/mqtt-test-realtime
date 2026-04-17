const mqtt = require('mqtt')
const { createClient } = require("redis");

const BROKER = 'mqtt://emqx:1883'
const NO_PERMISSON_PUBLISH_TOPIC = '$SYS/no-permission-test/1'
const NO_PERMISSON_SUBSCRIBE_TOPIC = '$SYS/no-permission-test/1'
const SIMULATE_INTERVAL = 1000

// 🔥 Cambia esto a true/false para activar o desactivar fallos
const ENABLE_FAILURES = false;

function createClientMQTT(clientId = '', options = {}) {
  return new Promise((resolve, reject) => {
    const client = mqtt.connect(BROKER, {
      clientId,
      protocolVersion: 5,
      reconnectPeriod: 1000, // reconexión automática
      ...options
    })
    client.on('connect', () => {      
      console.log(`✔️ client ${clientId} connected`);
      resolve(client)
    }
    )
    client.on('reconnect', () => {
      console.log(`🔄 client ${clientId} reconnecting...`);
    });

    client.on('close', () => {
      console.log(`❌ client ${clientId} disconnected`);
    });

    client.on('error', (err) => {
      console.log(`⚠️ client ${clientId} error:`, err.message);
      reject(err)
    }
    )
  })
}

main()

async function main() {
  

  const client2 = await createClientMQTT('mqtt-to-redis-simulate-session', {
    clean: false,
    protocolVersion: 4,
  })
  client2.subscribe('message-drop-test/expiry/+', () => {
    client2.end()
  })

  const clientList = []
  for (let i = 0; i < 11; i++) {
    const client = await createClientMQTT(`mqtt-to-redis-simulate-${i}`)
    clientList.push(client)
  }
  const startAt = Date.now()

  setInterval(() => {
    clientList.forEach(async (client) => {
      if (!client.connected) {
        return
      }
      const { clientId } = client.options
      // no permission to subscribe and publish
      client.subscribe(NO_PERMISSON_SUBSCRIBE_TOPIC)
      client.publish(NO_PERMISSON_PUBLISH_TOPIC, 'hello world')

      // message drop by no-subscribe
      client.publish(`message-drop-test/${clientId}`, 'hello world')

      // message drop by expiry
      client.publish(`message-drop-test/expiry/${clientId}`, 'hello world', {
        retain: true,
        properties: {
          messageExpiryInterval: 1
        }
      })

      const tempRand = Math.random() * 50;
      const humRand = Math.random() * 100;
      const RPMRand = Math.random() * 1000;

      // store last message
      client.publish(`store-last-message/${clientId}`, JSON.stringify({
        message: 'this is a stored message',
        clientId: clientId,
        duration: Math.floor((Date.now() - startAt) / 1000) + 's',
        temp: tempRand,
        hum: humRand,
        rpm: RPMRand
      }))

      // 🔥 Fallos opcionales
      if (ENABLE_FAILURES) {
        const r = Math.random();
        if (r> 0.8) {
          // disconnect by frame too large(1KB)
          client.publish(`message-drop-test/${clientId}`, 'this is a large payload'.repeat(1024))
        } else if (r > 0.6) {
          // disconnect by bad topic
          client.publish('f/+', 'bad topic')
        } else if (r > 0.4) {
          // disconnect by disabled qos
          client.publish('t/1', 'qos 2', { qos: 2 })
        }
      }

    })
  }, SIMULATE_INTERVAL)
}
