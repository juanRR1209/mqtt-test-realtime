# mqtt-to-redis

Ingesta de datos IoT en Redis utilizando MQTT y EMQX | Integración MQTT Redis

## Introducción

Este repositorio se basa en la documentación oficial de [EMQX - MQTT and Redis](https://www.emqx.com/en/blog/mqtt-and-redis).

Este tutorial muestra cómo utilizar MQTT para ingestar datos IoT y eventos de clientes en Redis. Utilizamos [Redis](https://Redis.com/) para recopilar estadísticas sobre resultados de autorización de clientes EMQX y razones de mensajes descartados, además de almacenar mensajes de tópicos específicos. Los datos se visualizan en Grafana.

![MQTT en tiempo real](./image/mqtt-realtime.png)

**¿Por qué Redis?**

- Redis tiene un alto desempeño, lo que lo convierte en una opción ideal para almacenar en caché mensajes IoT, permitiendo el almacenamiento rápido y la recuperación de datos masivos generados por dispositivos y sensores. Sus rápidas capacidades de lectura y escritura, junto con baja latencia, aseguran procesamiento de datos en tiempo real y responsividad.

- Redis demuestra flexibilidad a través de su rico conjunto de comandos y estructuras de datos, permitiendo procesamiento diverso de datos en escenarios IoT. Utilizando contadores de Redis y comandos relacionados, se hace posible el conteo fácil de eventos y agregación de datos. Por ejemplo, se puede calcular la actividad del dispositivo o datos promedio de sensores, proporcionando soporte robusto para análisis y monitoreo de datos en tiempo real.

- El poderoso soporte de Redis para datos geoespaciales juega un papel crucial en aplicaciones IoT. Con el tipo de dato geoespacial de Redis y comandos relacionados, almacenar y consultar información de ubicación de dispositivos o usuarios se vuelve conveniente. Esto es útil en aplicaciones como servicios de ubicación, seguimiento logístico y búsqueda de dispositivos cercanos. Además, combinando información geoespacial con otros datos permite análisis geoespacial más complejos y visualización.

En general, el uso generalizado de Redis en IoT se atribuye a su alto desempeño, flexibilidad y capacidades ricas en características. Sirve como una solución confiable de almacenamiento y procesamiento de datos, proporcionando gestión de datos eficiente, en tiempo real y escalable para aplicaciones IoT, mientras soporta operaciones de datos complejas para cumplir con diversos requisitos de casos de uso IoT.

## Arquitectura

| Nombre                                                   | Versión | Descripción                                                                                                                                       |
| -------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [EMQX Enterprise](https://www.emqx.com/en/products/emqx) | 5.0.3+  | Broker MQTT utilizado para el intercambio de mensajes entre clientes MQTT y Redis.                                                                |
| [Node.js](https://nodejs.org)                            | 18.17   | Simulación de publicación de mensajes, autorización y eventos de mensajes descartados para clientes MQTT.                                         |
| [Redis](https://redis.io/)                               | 7.0.12  | Estadísticas sobre resultados de autorización de clientes y razones de mensajes descartados, almacenamiento de mensajes para tópicos específicos. |
| [Grafana](https://grafana.com/)                          | 9.5.1+  | Plataforma de visualización utilizada para mostrar y analizar los datos recopilados.                                                              |

## Cómo usar

1. Asegúrate de tener [docker](https://www.docker.com/) instalado, luego ejecuta los siguientes comandos para iniciar la demostración:

```bash
docker compose up -d
```

2. Ejecuta los siguientes comandos para ver los datos en Redis:

```bash
docker compose exec -it redis bash

redis-cli

keys *
1) "emqx_message_dropped_count"
2) "emqx_messages"
3) "disconnected_reason"
4) "authz_result"
5) "message_dropped_reason"
6) "authz_source"
```

3. Si deseas ver el resultado del análisis de eventos del cliente y los mensajes almacenados en el panel de Grafana, puedes abrir <http://localhost:3000> en tu navegador e iniciar sesión con `admin:public`.
   > Cuando inicies por primera vez, tendrás que esperar 2-3 minutos para que la página esté disponible debido a la necesidad de instalar la fuente de datos de Redis.

## Licencia

[Apache License 2.0](./LICENSE)
