/* ===== GALERÍA ===== */
const POR_PAGINA_ADMIN = 24;
const MAX_FOTOS_POR_VEZ = 10;
let fotoEditando = null;
let paginaGaleria = 1;

// Las categorías son opciones fijas, las mismas que usa la página pública
(function llenarCategorias() {
    const select = $("g-categoria");
    CATEGORIAS.forEach(c => {
        const opcion = document.createElement("option");
        opcion.textContent = c;
        select.append(opcion);
    });
})();

/* ---------- Subida (foto grande + miniatura) ---------- */

async function subirConMiniatura(archivo) {
    if (!archivo.type.startsWith("image/")) {
        throw new Error("\"" + archivo.name + "\" no es una imagen.");
    }
    if (archivo.size > 15 * 1024 * 1024) {
        throw new Error("\"" + archivo.name + "\" pesa demasiado (máximo 15 MB).");
    }

    const base = Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    const rutaGrande = base + ".jpg";
    const rutaMini = base + "-mini.jpg";

    const grande = await reducirImagen(archivo, 1600);
    const mini = await reducirImagen(archivo, 400);

    let r = await db.storage.from(BUCKET).upload(rutaGrande, grande, { contentType: "image/jpeg" });
    if (r.error) throw new Error(textoError(r.error));

    r = await db.storage.from(BUCKET).upload(rutaMini, mini, { contentType: "image/jpeg" });
    if (r.error) {
        await db.storage.from(BUCKET).remove([rutaGrande]);   // no dejar archivos sueltos
        throw new Error(textoError(r.error));
    }

    return {
        foto_url: db.storage.from(BUCKET).getPublicUrl(rutaGrande).data.publicUrl,
        miniatura_url: db.storage.from(BUCKET).getPublicUrl(rutaMini).data.publicUrl
    };
}

/* ---------- Formulario ---------- */

function limpiarFormGaleria() {
    fotoEditando = null;
    $("form-galeria").reset();
    $("g-fotos-grupo").hidden = false;
    $("g-edit-preview").hidden = true;
    $("titulo-galeria").textContent = "Subir fotos";
    $("btn-guardar-galeria").textContent = "Subir fotos";
    $("btn-cancelar-galeria").hidden = true;
}

function editarFoto(f) {
    fotoEditando = f;
    $("g-titulo").value = f.titulo || "";

    const select = $("g-categoria");
    if (f.categoria && ![...select.options].some(o => o.value === f.categoria)) {
        const opcion = document.createElement("option");
        opcion.textContent = f.categoria;
        select.append(opcion);
    }
    select.value = f.categoria || CATEGORIAS[0];

    $("g-fotos-grupo").hidden = true;
    $("g-edit-preview").src = f.miniatura_url || f.foto_url;
    $("g-edit-preview").hidden = false;
    $("titulo-galeria").textContent = "Editar foto";
    $("btn-guardar-galeria").textContent = "Guardar cambios";
    $("btn-cancelar-galeria").hidden = false;
    $("form-galeria").scrollIntoView({ behavior: "smooth" });
    $("g-titulo").focus();
}

$("btn-cancelar-galeria").addEventListener("click", () => {
    limpiarFormGaleria();
    mensaje("");
});

$("form-galeria").addEventListener("submit", async (e) => {
    e.preventDefault();
    const titulo = $("g-titulo").value.trim();
    const categoria = $("g-categoria").value;
    const boton = $("btn-guardar-galeria");

    /* Edición: solo título y categoría */
    if (fotoEditando) {
        boton.disabled = true;
        try {
            await ejecutar(
                db.from("galeria")
                    .update({ titulo: titulo || null, categoria })
                    .eq("id", fotoEditando.id)
            );
        } catch (error) {
            boton.disabled = false;
            mensaje("No se pudo guardar: " + error.message, "error");
            return;
        }
        boton.disabled = false;
        mensaje("Foto actualizada.");
        limpiarFormGaleria();
        cargarGaleriaAdmin(1);
        return;
    }

    /* Subida nueva */
    const archivos = Array.from($("g-fotos").files);
    if (archivos.length === 0) {
        mensaje("Elige al menos una foto.", "error");
        return;
    }
    if (archivos.length > MAX_FOTOS_POR_VEZ) {
        mensaje("Elige máximo " + MAX_FOTOS_POR_VEZ + " fotos a la vez.", "error");
        return;
    }

    boton.disabled = true;
    let subidas = 0;
    const fallos = [];

    for (const archivo of archivos) {
        mensaje("Subiendo foto " + (subidas + fallos.length + 1) + " de " + archivos.length + "...", "info");
        let urls = null;
        try {
            urls = await subirConMiniatura(archivo);
            await ejecutar(db.from("galeria").insert([{
                titulo: titulo || null,
                categoria,
                foto_url: urls.foto_url,
                miniatura_url: urls.miniatura_url
            }]));
            subidas++;
        } catch (error) {
            console.error(error);
            if (urls) {   // si falló el registro, se quitan los archivos subidos
                await borrarArchivo(urls.foto_url);
                await borrarArchivo(urls.miniatura_url);
            }
            fallos.push(archivo.name + ": " + (error.message || "error desconocido"));
        }
    }

    boton.disabled = false;

    if (fallos.length === 0) {
        mensaje(subidas === 1 ? "Foto subida." : subidas + " fotos subidas.");
        $("form-galeria").reset();
    } else {
        mensaje("Se subieron " + subidas + " fotos. No se pudieron subir: " + fallos.join(" | "), "error");
    }
    cargarGaleriaAdmin(1);
    mostrarEspacio();
});

/* ---------- Lista ---------- */

function crearTarjetaGaleria(f) {
    const item = document.createElement("article");
    item.className = "admin-gal-item";

    const img = document.createElement("img");
    img.src = f.miniatura_url || f.foto_url;
    img.alt = f.titulo || "Foto de la galería";
    img.loading = "lazy";
    img.onerror = () => img.remove();

    const titulo = document.createElement("strong");
    titulo.textContent = f.titulo || "(sin título)";

    const categoria = document.createElement("small");
    categoria.textContent = f.categoria || "";

    const acciones = document.createElement("div");
    acciones.className = "admin-gal-actions";

    const bEditar = document.createElement("button");
    bEditar.type = "button";
    bEditar.className = "admin-btn admin-btn-small";
    bEditar.textContent = "Editar";
    bEditar.addEventListener("click", () => editarFoto(f));

    const bBorrar = document.createElement("button");
    bBorrar.type = "button";
    bBorrar.className = "admin-btn admin-btn-small admin-btn-danger";
    bBorrar.textContent = "Borrar";
    bBorrar.addEventListener("click", () => borrarFoto(f));

    acciones.append(bEditar, bBorrar);
    item.append(img, titulo, categoria, acciones);
    return item;
}

async function cargarGaleriaAdmin(pagina = 1) {
    const cont = $("lista-galeria");
    const masBoton = $("g-mas");
    if (pagina === 1) cont.textContent = "Cargando...";

    try {
        const { fotos, paginas } = await obtenerFotos(pagina, POR_PAGINA_ADMIN);
        if (pagina === 1) cont.textContent = "";

        if (fotos.length === 0 && pagina === 1) {
            cont.textContent = "Todavía no hay fotos en la galería.";
            masBoton.hidden = true;
            return;
        }

        fotos.forEach(f => cont.append(crearTarjetaGaleria(f)));
        paginaGaleria = pagina;
        masBoton.hidden = pagina >= paginas;
    } catch (error) {
        console.error(error);
        cont.textContent = "No se pudo cargar la galería.";
        masBoton.hidden = true;
    }
}

$("g-mas").addEventListener("click", () => cargarGaleriaAdmin(paginaGaleria + 1));

async function borrarFoto(f) {
    if (!confirm("¿Borrar esta foto de la galería? Esta acción no se puede deshacer.")) return;

    try {
        await ejecutar(db.from("galeria").delete().eq("id", f.id));
    } catch (error) {
        mensaje("No se pudo borrar: " + error.message, "error");
        return;
    }
    await borrarArchivo(f.foto_url);
    await borrarArchivo(f.miniatura_url);

    if (fotoEditando && fotoEditando.id === f.id) limpiarFormGaleria();
    mensaje("Foto borrada.");
    cargarGaleriaAdmin(1);
    mostrarEspacio();
}

/* ---------- Espacio usado ---------- */

async function bytesUsados() {
    let total = 0;
    let offset = 0;
    while (true) {
        const { data, error } = await db.storage.from(BUCKET).list("", { limit: 1000, offset });
        if (error) throw error;
        total += data.reduce((t, a) => t + ((a.metadata && a.metadata.size) || 0), 0);
        if (data.length < 1000) break;
        offset += 1000;
    }
    return total;
}

async function mostrarEspacio() {
    const el = $("g-espacio");
    try {
        const bytes = await bytesUsados();
        const mb = bytes / 1048576;
        const pct = Math.round(bytes / 1073741824 * 100);
        el.textContent = "Espacio usado en fotos: " + mb.toFixed(1) + " MB de los 1 024 MB gratuitos (" + pct + " %).";
        el.className = "admin-msg " + (pct >= 80 ? "admin-msg-error" : "admin-msg-info");
    } catch (error) {
        console.error(error);
        el.textContent = "";
    }
}

/* ---------- Inicio ---------- */

document.addEventListener("sesion-iniciada", () => {
    cargarGaleriaAdmin(1);
    mostrarEspacio();
});