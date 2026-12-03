# Gracias por existir – Guía de instalación (sin conocimientos técnicos)

## A. Crear el proyecto en Supabase (gratis)
1. Entre a https://supabase.com y cree una cuenta (puede usar Google).
2. Toque **New project**. Nombre: `gracias-por-existir`. Cree una contraseña de base de datos (guárdela). Región: la más cercana (por ejemplo, East US). Espere 1–2 minutos.
3. Menú izquierdo **SQL Editor** → **New query**. Abra `schema.sql`, copie TODO, péguelo y toque **Run**. Debe decir "Success".
4. Menú **Authentication → Users → Add user → Create new user**. Escriba su correo y una contraseña segura; marque **Auto Confirm User**. Ese será el único acceso a `admin.html`.
5. Menú **Authentication → Sign In / Providers**: apague **Allow new users to sign up** (así nadie más puede crear cuentas).
6. Menú **Project Settings → API**: copie **Project URL** y la clave **anon public** (o "publishable"). NUNCA use la `service_role`.

## A2. Aprobación del docente (obligatorio)
En **SQL Editor → New query** pegue todo `aprobacion.sql` y toque **Run**. Hágalo ANTES de publicar los archivos nuevos: sin esto nadie recibe constancia.

## B. Configurar la página
7. Abra `config.js` con el Bloc de notas. Pegue el Project URL y la clave anon. Cambie `WHATSAPP_AYUDA` por el número de ayuda (ej. `50761234567`). Guarde.
   (Opcional) Para logo y sello del centro, convierta las imágenes PNG a "data URL" base64 y péguelas en `LOGO` y `SELLO`.

## C. Publicar en GitHub Pages
8. Cree cuenta en https://github.com → **New repository** (nombre `taller-gracias`, público) → **Create**.
9. Toque **uploading an existing file**, arrastre `index.html`, `admin.html`, `style.css`, `app.js`, `config.js` → **Commit changes**. (No suba `schema.sql` ni este archivo si no quiere.)
10. **Settings → Pages → Branch: main / (root) → Save**. En 1–2 minutos tendrá el enlace `https://SUUSUARIO.github.io/taller-gracias/`.
    - Alternativa Vercel: vercel.com → Add New Project → arrastre la carpeta.
11. Padres: envíe el enlace principal. Docente: agregue `/admin.html` al final.

## D. Pruebas antes de enviar (Android viejo y iPhone)
- [ ] La página abre por datos móviles y carga rápido; letra grande, sin zoom.
- [ ] Barra "Paso X de 6" avanza en cada pantalla.
- [ ] Registro: cada error aparece junto a su campo (WhatsApp con 7 dígitos, cédula mal escrita, sin foto, sin casilla).
- [ ] Cédulas válidas: 8-123-456, E-8-123, PE-1-123, N-12-123.
- [ ] El botón de foto abre la cámara trasera; se ve la vista previa; "Repetir foto" funciona.
- [ ] "El estudiante no tiene cédula" cambia a fecha de nacimiento y se puede revertir.
- [ ] Lectura: "Continuar" se activa a los 25 s con cuenta regresiva; "Escuchar" lee en voz alta y "Detener" funciona.
- [ ] Foto en familia: es obligatoria (no hay "Omitir"); sin foto no se puede continuar. En admin.html, "Pedir repetir foto" devuelve al padre a ese paso y abre WhatsApp con el aviso.
- [ ] "He terminado el taller" muestra la constancia; el PDF (carta horizontal) NO muestra cédula, foto ni WhatsApp.
- [ ] **Compartir por WhatsApp** abre la hoja de compartir con el PDF adjunto (Android y iPhone). Si el navegador no lo permite, solo aparece "Descargar PDF" y el texto del clip.
- [ ] Al terminar, el padre ve "El profesor las revisará" (sin PDF). En admin.html, "✅ Aprobar" y luego el padre ve su constancia (Compartir/Descargar PDF).
- [ ] admin.html: "📄 PDF de revisión" baja un PDF con datos, fotos y respuestas de esa familia (sin cédula).
- [ ] Cierre el navegador a mitad, vuelva a entrar con "Ya empecé. Quiero continuar" + cédula y retoma en su paso.
- [ ] Con una cédula ya completada, vuelve a generar su constancia.
- [ ] Botón flotante "Ayuda" abre WhatsApp con el número correcto.
- [ ] admin.html: login, contador "X de 26", ver cédula/foto (la imagen caduca en 60 s), icono de WhatsApp, Excel, Registrar manualmente, Reimprimir, Eliminar fotos de cédula (con confirmación).
- [ ] En Supabase → Table Editor, confirme que un visitante sin sesión no puede leer registros (la API devuelve vacío/error).

Notas: el estado "Pendiente" solo se ve si hay un registro sin avanzar; los padres que no han entrado aún no aparecen en la tabla (solo cuentan en "X de 26"). Después del 11 de diciembre exporte el Excel y use "Eliminar fotos de cédula".
