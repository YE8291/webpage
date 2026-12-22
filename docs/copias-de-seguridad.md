# Copias de seguridad

> **Estado:** existe el respaldo **manual** para la pila de producción con Docker. Lo demás de este documento (programación automática, retención, cifrado y alertas) está **PENDIENTE**: no hay temporizadores ni tareas cron en el repositorio.

## Respaldo manual (disponible)

```bash
scripts/respaldar.sh ~/respaldos
```

Crea en la carpeta indicada, con permisos solo para tu usuario:

- `golden-AAAAMMDD-HHMMSS.dump`: base de datos (`pg_dump -Fc`).
- `golden-AAAAMMDD-HHMMSS-media.tar`: imágenes subidas.

El sitio puede seguir encendido. Conviene hacerlo antes de cada actualización, copiar los archivos a otro equipo o disco y guardar `.env` aparte.

Para restaurar (reemplaza los datos actuales y pide confirmación):

```bash
scripts/importar.sh ~/respaldos/golden-FECHA.dump ~/respaldos/golden-FECHA-media.tar
```

# Plan de respaldos automáticos (pendiente)

## Qué se respalda

1. **Base de datos PostgreSQL**: contiene usuarios, patrocinadores, actividades, áreas y todo el contenido editable.
2. **Archivos subidos (medios)**: fotografías y logotipos que se carguen desde el panel (la carpeta indicada por `MEDIA_DIR`; por defecto `media/`).
3. **Archivo `.env`**: contiene secretos (`PAYLOAD_SECRET`, contraseña de la base de datos). Se guarda **por separado y de forma segura** (por ejemplo, en un gestor de contraseñas con acceso limitado), nunca junto con las copias de la base de datos ni en el repositorio. Sin `PAYLOAD_SECRET` original las sesiones existentes dejan de ser válidas, por lo que conviene conservarlo.

El código fuente ya está respaldado en Git y no forma parte de este plan.

## Copia diaria de la base de datos

- Una vez al día, en horario de baja actividad, con `pg_dump` en formato personalizado (`-Fc`), que está comprimido y permite restauración selectiva con `pg_restore`.
- Los archivos se nombran con fecha y hora (por ejemplo, `yellow_web-AAAA-MM-DD.dump`) y se guardan en un directorio local con permisos restringidos (`700`, propiedad del usuario del servicio).
- Los archivos subidos se copian en el mismo horario (por ejemplo, con `rsync` o un archivo `tar` comprimido).

## Retención

| Tipo | Cantidad |
| --- | --- |
| Diarias | 7 |
| Semanales | 4 |
| Mensuales | 6 |

Las copias que excedan estos límites se eliminan automáticamente después de verificar que la copia nueva se creó correctamente.

## Copia cifrada fuera del servidor

- Una copia de cada respaldo se cifra antes de salir del servidor (por ejemplo, con `age` o `gpg`) y se envía a un destino externo: un disco o equipo distinto en otro lugar físico, o un almacenamiento remoto.
- La clave de descifrado se guarda fuera del servidor y fuera de las copias.
- El servidor no debe tener permisos para borrar o modificar copias ya enviadas, para protegerlas ante fallos o ataques.

## Programación con systemd

- Un servicio (`.service`) de tipo `oneshot` ejecuta el respaldo.
- Un temporizador (`.timer`) con `OnCalendar=daily` y `Persistent=true` lo lanza, de modo que si el servidor estaba apagado se ejecuta al encenderse.
- El servicio corre con un usuario sin privilegios y con las restricciones de seguridad de systemd que apliquen.
- Los registros se consultan con `journalctl`.

## Alertas de fallo

- Si el servicio termina con error (`OnFailure=` de systemd), se envía una notificación al equipo responsable (correo, mensaje a un canal del equipo u otro medio acordado).
- También se alerta si no existe una copia reciente (por ejemplo, la última tiene más de 26 horas) o si el tamaño es anormalmente pequeño.

## Procedimiento de restauración

1. Detener la aplicación.
2. Descifrar la copia elegida, si proviene del almacenamiento externo.
3. Crear una base de datos vacía (o recrear la existente).
4. Restaurar con `pg_restore --clean --if-exists --no-owner -d <base_de_datos> <archivo.dump>`.
5. Restaurar los archivos subidos en su directorio.
6. Colocar el `.env` original, iniciar la aplicación y verificar que se puede iniciar sesión y que el contenido y las imágenes se muestran bien.

Los pasos exactos se afinarán y documentarán cuando se implemente el plan.

## Prueba periódica de restauración

Una copia que nunca se ha restaurado no es una copia confiable. Cada trimestre (y después de cualquier cambio importante en la base de datos) se restaura la última copia en un entorno separado, se comprueba que la aplicación funciona con esos datos y se registra la fecha y el resultado de la prueba.
