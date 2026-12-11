# Sitio web de la Escuela Reinaldo Chico García

Sitio web institucional de la Escuela Reinaldo Chico García, parroquia Sinincay, cantón Cuenca (Ecuador). Fue desarrollado como práctica de servicio comunitario de la Universidad Politécnica Salesiana (UPS).

- **Sitio publicado:** https://escuela-reinaldo-chico-garcia.netlify.app
- **Panel de administración:** https://escuela-reinaldo-chico-garcia.netlify.app/admin/

## Qué incluye

**Sitio público**, adaptable a celular, con estas secciones:

- Inicio
- Quiénes somos (con la reseña histórica de la institución)
- Autoridades y docentes
- Oferta educativa
- Uniformes
- Galería
- Noticias y novedades
- Contacto

**Panel de administración**, con inicio de sesión, para que la escuela actualice sin tocar código:

- Noticias
- Horarios
- Requisitos de matrícula
- Galería de fotos
- Personal (autoridades y docentes)

Los cambios hechos desde el panel se ven en el sitio de inmediato y no requieren volver a publicar el código.

## Tecnologías

- HTML, CSS y JavaScript
- Bootstrap 5.3.9 y Bootstrap Icons
- Supabase: base de datos (PostgreSQL), autenticación y almacenamiento de fotos
- Netlify: publicación del sitio
- GitHub: código fuente
- Figma: prototipo del diseño

## Estructura del proyecto

```
admin/      Páginas del panel de administración
assets/     Imágenes y otros recursos
css/        Hojas de estilo
database/   Script SQL de la base de datos (base_de_datos.sql)
js/         Scripts del sitio y del panel (incluye config.js)
*.html      Páginas públicas del sitio
```

## Ejecutarlo en tu computadora

El sitio es estático y no necesita instalar nada.

1. Descarga o clona este repositorio.
2. Ábrelo en Visual Studio Code.
3. Instala la extensión **Live Server** y abre `index.html` con "Open with Live Server".

## Configurar Supabase (para una instalación nueva)

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. En **SQL Editor**, ejecuta una sola vez el contenido de `database/base_de_datos.sql`. Crea las tablas y los permisos.
3. En **Authentication > Users**, crea el usuario administrador con **Add user** y marca **Auto Confirm User**. Copia su **User UID**.
4. Registra al administrador en la tabla `administradores`, desde **SQL Editor**:

   ```sql
   insert into public.administradores (user_id, correo)
   select id, email from auth.users
   where lower(email) = lower('CORREO_DEL_ADMINISTRADOR')
   on conflict (user_id) do nothing;
   ```

   Comprueba el resultado con `select * from public.administradores;`. Debe aparecer una fila con ese correo.
5. En **Project Settings > API**, copia la **Project URL** y la clave pública (`anon` o `publishable`) y pégalas en `js/config.js`.
6. En **Authentication > URL Configuration**, escribe en **Site URL** la dirección del sitio y agrégala también en **Redirect URLs** (con `/**` al final).

## Publicación

El sitio se publica en Netlify, conectado a este repositorio:

- Cada `git push` a la rama `main` publica una versión nueva.
- No hay comando de compilación: Netlify publica la carpeta principal tal como está.
- El repositorio es **público** a propósito: el plan gratuito de Netlify bloquea la publicación desde repositorios privados cuando quien sube el código no es el único colaborador reconocido.

## Mantenimiento

- **Contenido** (noticias, horarios, matrículas, galería, personal): se cambia desde el panel de administración. No hace falta publicar nada.
- **Código** (diseño, textos fijos como la reseña histórica): se edita en los archivos HTML y CSS y se publica con `git push`.
- **Límites de los planes gratuitos:**
  - Supabase pausa los proyectos que pasan una semana sin actividad. Si el sitio deja de mostrar noticias, horarios o fotos, hay que entrar a Supabase y reactivar el proyecto.
  - Netlify tiene créditos mensuales y cada publicación de código consume créditos. Conviene agrupar los cambios y probarlos antes en la computadora.
- **Seguridad:** en `js/config.js` va solo la clave pública de Supabase. Nunca subas al repositorio una clave `service_role` o `secret`, ni contraseñas. Cambia la contraseña del administrador al recibirla.

## Créditos

Desarrollado por Darwin Mendoza, estudiante de Ingeniería de Software de la Universidad Politécnica Salesiana, como práctica de servicio comunitario en 2026. El contenido y las imágenes pertenecen a la Escuela de Educación Básica Reinaldo Chico García.
