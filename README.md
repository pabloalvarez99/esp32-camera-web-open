# Cámara ESP32

Visor de ESP32-CAM para Vercel sin contraseña. Solicita una imagen cada segundo después de terminar la anterior. El navegador consulta una función de Vercel; esa función solicita imágenes a un puente local mediante un token independiente.

## Desplegar

Instala Vercel CLI, ejecuta `vercel login` y luego `node deploy.mjs`.

Configura `.env.local` con `BRIDGE_URL`, `BRIDGE_TOKEN` y `CAMERA_URL`. Los secretos quedan fuera de Git. `BRIDGE_URL` apunta al túnel HTTPS del puente, nunca a la dirección privada de la cámara.

## Puente

Ejecuta `node --env-file=.env.local bridge.mjs` y conecta un túnel al puerto `127.0.0.1:8787`. El PC y la cámara deben permanecer encendidos. En el equipo de instalación se administran con `systemctl --user status esp32-camera-bridge esp32-camera-tunnel`.

El túnel Quick Tunnel cambia de dirección al reiniciar su proceso. En este PC, `esp32-camera-sync.timer` comprueba la dirección cada minuto y `sync-tunnel.mjs` actualiza Vercel cuando cambia. Valida primero que el nuevo túnel entregue una imagen y guarda la dirección local solo después de desplegar correctamente. Necesita la sesión de Vercel CLI vigente. Puedes consultar `journalctl --user -u esp32-camera-sync`. Para una dirección estable sin redespliegues, configura un túnel de Cloudflare con nombre y dominio propio.


## Contador de presencia

El navegador carga YOLOS Tiny cuantizado desde Hugging Face mediante Transformers.js y un Web Worker. Se cuentan segundos mientras detecta alguna persona con confianza mínima de 0.6. La presencia no identifica a nadie ni mide actividad laboral. El total diario se guarda en localStorage del navegador. Se pausa al ocultar la página, pausar la cámara, perder imagen o dejar de recibir detecciones recientes. No cuenta con la página cerrada ni comparte el total entre dispositivos.

## Licencia

MIT. Ver [LICENSE](LICENSE).
