# Marantec maveo

Controle sus puertas de garaje Marantec maveo desde Gladys, a través de la nube de Marantec.

## Instalación

En Gladys, abra **Integraciones** y luego la tienda de integraciones externas. Busque **Marantec maveo**, haga clic en **Instalar** y espere a que arranque el contenedor.

## Configuración

Abra la pestaña **Configuración**, introduzca el correo y la contraseña de su cuenta de la aplicación maveo y elija su región (Europa o Estados Unidos). Guarde: la integración se conecta a la nube de Marantec y muestra su estado. Gladys guarda la contraseña y nunca se escribe en los registros.

## Dispositivos

Cada puerta de garaje de la cuenta se convierte en un dispositivo de Gladys con tres funciones: **Puerta de garaje** (interruptor: encendido abre, apagado cierra), **Puerta entreabierta** (sensor de apertura: activo en cuanto la puerta no está cerrada del todo) y **Luz de la puerta**. La nube envía los estados y se releen cada minuto por seguridad. El stick maveo solo funciona por la nube: no hay modo local.

## Escenas y paneles

**Disparadores:** _Estado de la puerta de garaje modificado_ (filtro por puerta y estado, variables `state` y `door_name`) y _Puerta de garaje sin conexión_. **Acciones:** abrir, cerrar, detener una puerta y controlar su luz. **Widget:** _Puertas de garaje_ muestra el estado de cada puerta con botones abrir, cerrar y parar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-marantec-maveo/issues).
