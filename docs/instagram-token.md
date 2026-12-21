# Token de Instagram: cómo generar uno nuevo (solo si llega el aviso)

El token vigente está en Supabase, tabla `app_secrets`, clave `IG_ACCESS_TOKEN`. Lo leen la publicación diaria
(`scripts/instagram/publish.mjs`) y la revisión semanal (`.github/workflows/instagram-token.yml`), que lo renueva sola
cuando puede. Solo tienes que hacer esto si te llega el email "Instagram: el token ha caducado" o "caduca pronto".

A 21-12-2026 el token es de Facebook Login (empieza por `EAA`), de la app "Hybrid Race Hub Publisher", es válido y
no tiene fecha de caducidad (token de página obtenido de un token de usuario de larga duración).

## Pasos (una vez)

1. Entra en https://developers.facebook.com/tools/explorer/ con la cuenta que administra la página de Facebook vinculada a @hybridracehub_spain.
2. Arriba a la derecha, en "Meta App", elige **Hybrid Race Hub Publisher**.
3. En "User or Page", elige **Get User Access Token** y marca estos permisos: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `business_management`. Pulsa **Generate Access Token** y acepta.
4. Copia el token y ábrelo en https://developers.facebook.com/tools/debug/accesstoken/ → botón **Extend Access Token** (abajo). Copia el token de larga duración que aparece.
5. Vuelve al Graph API Explorer, pega ese token largo en "Access Token" y ejecuta `GET me/accounts`. En la respuesta, copia el `access_token` de tu página: ese token de página **no caduca**.
6. En Supabase (https://supabase.com/dashboard/project/ssyljhtganuaanczxeep/editor) abre la tabla `app_secrets` y edita la fila `IG_ACCESS_TOKEN`: pega el token en `value` y deja `expires_at` vacío. (Si no hay fila, créala con `key` = `IG_ACCESS_TOKEN`.)
7. Opcional pero recomendable: pega también el token en GitHub → Settings → Secrets and variables → Actions → `IG_ACCESS_TOKEN` (es la reserva si Supabase falla).
8. Comprueba: en GitHub → Actions → **Instagram token** → Run workflow. Debe decir "válido".

## Renovación automática completa (opcional)

Si añades los secretos `FB_APP_ID` y `FB_APP_SECRET` (App Settings → Basic de la app en developers.facebook.com),
el workflow semanal también puede renovar tokens de usuario que caduquen. Con un token de página que no caduca no hace falta.
