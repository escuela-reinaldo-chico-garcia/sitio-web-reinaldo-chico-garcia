const BUCKET = "fotos";
const $ = id => document.getElementById(id);
// Convierte los errores técnicos de Supabase en un mensaje claro
function textoError(error) {
    const tecnico = (error && error.message) || "";

    if (/jwt expired|invalid jwt/i.test(tecnico) || (error && error.status === 401)) {
        return "Tu sesión venció. Cierra sesión y vuelve a entrar.";
    }

    const sinPermiso =
        (error && (error.code === "42501" || error.status === 403 ||
                error.statusCode === "403" || error.statusCode === 403)) ||
        /row-level security|not authorized/i.test(tecnico);

    return sinPermiso
        ? "Tu usuario no tiene permiso para hacer este cambio."
        : (tecnico || "error desconocido");
}

// Supabase no da error cuando una regla de seguridad impide editar o borrar:
// simplemente no afecta ninguna fila. Este ayudante lo detecta.
async function ejecutar(consulta) {
    const { data, error } = await consulta.select();
    if (error) throw new Error(textoError(error));
    if (!data || data.length === 0) {
        throw new Error("No se hizo el cambio: tu usuario no tiene permiso o el elemento ya no existe.");
    }
    return data;
}

let editando = null;   // noticia que se está editando (o null si es nueva)

function mensaje(texto, tipo = "ok") {
    const el = $("mensaje");
    el.textContent = texto;
    el.className = "admin-msg admin-msg-" + tipo;
    el.hidden = !texto;
}

function hoy() {
    return new Date().toLocaleDateString("en-CA");   // AAAA-MM-DD
}

/* ---------- FOTOS ---------- */

async function reducirImagen(archivo, maxAncho = 1200) {
    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(1, maxAncho / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";                       // fondo blanco para PNG con transparencia
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return new Promise(res => canvas.toBlob(res, "image/jpeg", 0.8));
}

async function subirFoto(archivo) {
    if (!archivo.type.startsWith("image/")) {
        throw new Error("El archivo debe ser una imagen (JPG, PNG o WebP).");
    }
    if (archivo.size > 15 * 1024 * 1024) {
        throw new Error("La foto pesa demasiado. Elige una de menos de 15 MB.");
    }
    const blob = await reducirImagen(archivo);
    const ruta = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    const { error } = await db.storage.from(BUCKET).upload(ruta, blob, { contentType: "image/jpeg" });
    if (error) throw new Error(textoError(error));
    return db.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}

function rutaDeUrl(url) {
    if (!url) return null;
    const marca = "/" + BUCKET + "/";
    const i = url.indexOf(marca);
    return i === -1 ? null : decodeURIComponent(url.slice(i + marca.length));
}

async function borrarArchivo(url) {
    const ruta = rutaDeUrl(url);
    if (!ruta) return;
    const { error } = await db.storage.from(BUCKET).remove([ruta]);
    if (error) console.error("No se pudo borrar el archivo:", error);
}

/* ---------- SESIÓN ---------- */

async function actualizarVista() {
    const { data: { session } } = await db.auth.getSession();
    $("vista-login").hidden = !!session;
    $("vista-panel").hidden = !session;
    $("btn-salir").hidden = !session;
    if (session) { 
        cargarLista();
        document.dispatchEvent(new Event("sesion-iniciada"));
    }
}

$("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const { error } = await db.auth.signInWithPassword({
        email: $("email").value.trim(),
        password: $("clave").value
    });
    if (error) console.error(error.message);
    $("clave").value = "";
    $("msg-login").textContent = error ? "Correo o contraseña incorrectos." : "";
    if (!error) actualizarVista();
});

$("btn-salir").addEventListener("click", async () => {
    await db.auth.signOut();
    limpiarFormulario();
    mensaje("");
    actualizarVista();
});

/* ---------- FORMULARIO ---------- */

function limpiarFormulario() {
    editando = null;
    $("form-noticia").reset();
    $("fecha").value = hoy();
    $("titulo-form").textContent = "Nueva noticia";
    $("btn-cancelar").hidden = true;
    $("foto-actual").hidden = true;
}

function editar(n) {
    editando = n;
    $("titulo").value = n.titulo || "";
    $("tipo").value = n.tipo || "Noticia";
    $("fecha").value = n.fecha || hoy();
    $("texto").value = n.texto || "";
    $("foto").value = "";
    $("quitar-foto").checked = false;

    const hayFoto = !!n.foto_url;
    $("foto-actual").hidden = !hayFoto;
    if (hayFoto) $("foto-actual-img").src = n.foto_url;

    $("titulo-form").textContent = "Editar noticia";
    $("btn-cancelar").hidden = false;
    $("form-noticia").scrollIntoView({ behavior: "smooth" });
    $("titulo").focus();
}

$("btn-cancelar").addEventListener("click", () => {
    limpiarFormulario();
    mensaje("");
});

$("form-noticia").addEventListener("submit", async (e) => {
    e.preventDefault();

    const titulo = $("titulo").value.trim();
    const texto = $("texto").value.trim();
    const tipo = $("tipo").value;
    const fecha = $("fecha").value;

    if (!titulo || !texto || !fecha) {
        mensaje("Completa el título, la fecha y el texto.", "error");
        return;
    }

    const boton = $("btn-guardar");
    boton.disabled = true;
    mensaje("Guardando...", "info");

    let fotoNueva = null;
    try {
        const archivo = $("foto").files[0];
        const fotoAnterior = editando ? editando.foto_url : null;
        let foto_url = fotoAnterior;
        let borrarAnterior = false;

        if (archivo) {
            fotoNueva = await subirFoto(archivo);
            foto_url = fotoNueva;
            borrarAnterior = !!fotoAnterior;
        } else if (editando && $("quitar-foto").checked) {
            foto_url = null;
            borrarAnterior = !!fotoAnterior;
        }

        const datos = { titulo, texto, tipo, fecha, foto_url };
        const consulta = editando
            ? db.from("noticias").update(datos).eq("id", editando.id)
            : db.from("noticias").insert([datos]);
        await ejecutar(consulta);

        if (borrarAnterior) await borrarArchivo(fotoAnterior);

        mensaje(editando ? "Noticia actualizada." : "Noticia publicada.");
        limpiarFormulario();
        await cargarLista();
    } catch (error) {
        console.error(error);
        if (fotoNueva) await borrarArchivo(fotoNueva);   // no dejar fotos huérfanas
        mensaje("No se pudo guardar: " + (error.message || "error desconocido"), "error");
    } finally {
        boton.disabled = false;
    }
});

/* ---------- LISTA ---------- */

function crearFila(n) {
    const fila = document.createElement("article");
    fila.className = "admin-row";

    if (n.foto_url) {
        const img = document.createElement("img");
        img.className = "admin-thumb";
        img.src = n.foto_url;
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => img.remove();
        fila.append(img);
    }

    const info = document.createElement("div");
    info.className = "admin-row-info";

    const meta = document.createElement("small");
    meta.textContent = (n.tipo || "Noticia") + " · " + formatearFecha(n.fecha);

    const titulo = document.createElement("strong");
    titulo.textContent = n.titulo || "(sin título)";

    info.append(meta, titulo);

    const acciones = document.createElement("div");
    acciones.className = "admin-row-actions";

    const bEditar = document.createElement("button");
    bEditar.type = "button";
    bEditar.className = "admin-btn admin-btn-small";
    bEditar.textContent = "Editar";
    bEditar.addEventListener("click", () => editar(n));

    const bBorrar = document.createElement("button");
    bBorrar.type = "button";
    bBorrar.className = "admin-btn admin-btn-small admin-btn-danger";
    bBorrar.textContent = "Borrar";
    bBorrar.addEventListener("click", () => borrar(n));

    acciones.append(bEditar, bBorrar);
    fila.append(info, acciones);
    return fila;
}

async function cargarLista() {
    const cont = $("lista-admin");
    try {
        const { noticias } = await obtenerNoticias(1, 50);
        cont.textContent = "";
        if (noticias.length === 0) {
            cont.textContent = "Todavía no hay noticias publicadas.";
            return;
        }
        noticias.forEach(n => cont.append(crearFila(n)));
    } catch (error) {
        console.error(error);
        cont.textContent = "No se pudo cargar la lista.";
    }
}

async function borrar(n) {
    if (!confirm("¿Borrar la noticia \"" + (n.titulo || "sin título") + "\"? Esta acción no se puede deshacer.")) return;

    try {
        await ejecutar(db.from("noticias").delete().eq("id", n.id));
    } catch (error) {
        mensaje("No se pudo borrar: " + error.message, "error");
        return;
    }
    if (n.foto_url) await borrarArchivo(n.foto_url);
    if (editando && editando.id === n.id) limpiarFormulario();
    mensaje("Noticia borrada.");
    cargarLista();
}

/* ---------- INICIO ---------- */

document.querySelectorAll(".admin-tab").forEach(boton => {
    boton.addEventListener("click", () => {
        document.querySelectorAll(".admin-tab").forEach(t => {
            const activa = t === boton;
            t.classList.toggle("active", activa);
            t.setAttribute("aria-selected", String(activa));
        });
        document.querySelectorAll(".admin-tabpanel").forEach(p => {
            p.hidden = p.id !== boton.dataset.tab;
        });
        mensaje("");
    });
});

$("fecha").value = hoy();
actualizarVista();