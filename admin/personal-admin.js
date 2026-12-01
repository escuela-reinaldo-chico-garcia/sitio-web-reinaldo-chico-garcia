/* ===== PERSONAL ===== */
let personas = [];
let personaEditando = null;
let asigEditando = null;

const NOMBRES_GRUPO = {
    autoridades: "Autoridades",
    aula: "Docentes de aula",
    tutores: "Tutores de grado",
    areas: "Docentes de área"
};

async function subirFotoPersona(archivo) {
    if (!archivo.type.startsWith("image/")) throw new Error("El archivo debe ser una imagen.");
    if (archivo.size > 15 * 1024 * 1024) throw new Error("La foto pesa demasiado (máximo 15 MB).");
    const blob = await reducirImagen(archivo, 600);
    const ruta = "personal-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
    const { error } = await db.storage.from(BUCKET).upload(ruta, blob, { contentType: "image/jpeg" });
    if (error) throw new Error(textoError(error));
    return db.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}

/* ---------- PERSONAS ---------- */

function limpiarFormPersona() {
    personaEditando = null;
    $("form-persona").reset();
    $("p-foto-actual").hidden = true;
    $("titulo-persona").textContent = "Nueva persona";
    $("btn-cancelar-persona").hidden = true;
}

function editarPersona(p) {
    personaEditando = p;
    $("p-nombre").value = p.nombre || "";
    $("p-foto").value = "";
    $("p-quitar-foto").checked = false;
    $("p-foto-actual").hidden = !p.foto_url;
    if (p.foto_url) $("p-foto-actual-img").src = p.foto_url;
    $("titulo-persona").textContent = "Editar persona";
    $("btn-cancelar-persona").hidden = false;
    $("form-persona").scrollIntoView({ behavior: "smooth" });
    $("p-nombre").focus();
}

$("btn-cancelar-persona").addEventListener("click", () => {
    limpiarFormPersona();
    mensaje("");
});

$("form-persona").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = $("p-nombre").value.trim();
    if (!nombre) {
        mensaje("Escribe el nombre.", "error");
        return;
    }

    const boton = $("btn-guardar-persona");
    boton.disabled = true;
    let fotoNueva = null;

    try {
        const archivo = $("p-foto").files[0];
        const anterior = personaEditando ? personaEditando.foto_url : null;
        let foto_url = anterior;
        let borrarAnterior = false;

        if (archivo) {
            fotoNueva = await subirFotoPersona(archivo);
            foto_url = fotoNueva;
            borrarAnterior = !!anterior;
        } else if (personaEditando && $("p-quitar-foto").checked) {
            foto_url = null;
            borrarAnterior = !!anterior;
        }

        const datos = { nombre, foto_url };
        const consulta = personaEditando
            ? db.from("personal").update(datos).eq("id", personaEditando.id)
            : db.from("personal").insert([datos]);
        await ejecutar(consulta);

        if (borrarAnterior) await borrarArchivo(anterior);

        mensaje(personaEditando ? "Persona actualizada." : "Persona agregada.");
        limpiarFormPersona();
        await cargarPersonas();
        await cargarAsignaciones();
    } catch (error) {
        console.error(error);
        if (fotoNueva) await borrarArchivo(fotoNueva);
        mensaje("No se pudo guardar: " + (error.message || "error desconocido"), "error");
    } finally {
        boton.disabled = false;
    }
});

function crearFilaPersona(p) {
    const fila = document.createElement("article");
    fila.className = "admin-row";

    const avatar = document.createElement("div");
    avatar.className = "admin-avatar";
    if (p.foto_url) {
        const img = document.createElement("img");
        img.src = p.foto_url;
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => img.remove();
        avatar.append(img);
    } else {
        const icono = document.createElement("i");
        icono.className = "bi bi-person-fill";
        icono.setAttribute("aria-hidden", "true");
        avatar.append(icono);
    }

    const info = document.createElement("div");
    info.className = "admin-row-info";
    const nombre = document.createElement("strong");
    nombre.textContent = p.nombre;
    info.append(nombre);

    const acciones = document.createElement("div");
    acciones.className = "admin-row-actions";

    const bEditar = document.createElement("button");
    bEditar.type = "button";
    bEditar.className = "admin-btn admin-btn-small";
    bEditar.textContent = "Editar";
    bEditar.addEventListener("click", () => editarPersona(p));

    const bBorrar = document.createElement("button");
    bBorrar.type = "button";
    bBorrar.className = "admin-btn admin-btn-small admin-btn-danger";
    bBorrar.textContent = "Borrar";
    bBorrar.addEventListener("click", () => borrarPersona(p));

    acciones.append(bEditar, bBorrar);
    fila.append(avatar, info, acciones);
    return fila;
}

function pintarPersonas() {
    const cont = $("lista-personas");
    const texto = $("p-buscar").value.trim().toLowerCase();
    const visibles = personas.filter(p => p.nombre.toLowerCase().includes(texto));

    cont.textContent = "";
    if (visibles.length === 0) {
        cont.textContent = personas.length === 0 ? "Todavía no hay personas." : "No hay resultados.";
        return;
    }
    visibles.forEach(p => cont.append(crearFilaPersona(p)));
}

function llenarSelectPersonas(valor) {
    const select = $("a-persona");
    select.textContent = "";
    personas.forEach(p => {
        const opcion = document.createElement("option");
        opcion.value = String(p.id);
        opcion.textContent = p.nombre;
        select.append(opcion);
    });
    if (valor) select.value = String(valor);
}

async function cargarPersonas() {
    try {
        const { data, error } = await db.from("personal").select("*").order("nombre", { ascending: true });
        if (error) throw error;
        personas = data;
        pintarPersonas();
        llenarSelectPersonas($("a-persona").value);
    } catch (error) {
        console.error(error);
        $("lista-personas").textContent = "No se pudo cargar la lista.";
    }
}

$("p-buscar").addEventListener("input", pintarPersonas);

async function borrarPersona(p) {
    const ok = confirm(
        "¿Borrar a \"" + p.nombre + "\"?\n\n" +
        "También se quitará de todos los grupos donde aparece (aula, tutores o áreas). " +
        "Esta acción no se puede deshacer.\n\n" +
        "Si solo cambió de grado, mejor edita su asignación."
    );
    if (!ok) return;

    try {
        await ejecutar(db.from("personal").delete().eq("id", p.id));
    } catch (error) {
        mensaje("No se pudo borrar: " + error.message, "error");
        return;
    }
    if (p.foto_url) await borrarArchivo(p.foto_url);
    if (personaEditando && personaEditando.id === p.id) limpiarFormPersona();
    mensaje("Persona borrada.");
    await cargarPersonas();
    await cargarAsignaciones();
}

/* ---------- ASIGNACIONES ---------- */

function actualizarCamposGrupo() {
    const esArea = $("a-grupo").value === "areas";
    $("a-cargo-grupo").hidden = esArea;
    $("a-area-grupo").hidden = !esArea;
    $("a-detalle-grupo").hidden = !esArea;
}

$("a-grupo").addEventListener("change", actualizarCamposGrupo);

function limpiarFormAsig() {
    asigEditando = null;
    $("form-asig").reset();
    $("a-orden").value = 100;
    actualizarCamposGrupo();
    $("titulo-asig").textContent = "Dónde aparece una persona";
    $("btn-cancelar-asig").hidden = true;
}

function editarAsig(a) {
    asigEditando = a;
    llenarSelectPersonas(a.persona_id);
    $("a-grupo").value = a.grupo;
    $("a-cargo").value = a.cargo || "";
    $("a-area").value = a.area || "";
    $("a-detalle").value = a.detalle || "";
    $("a-orden").value = a.orden ?? 100;
    actualizarCamposGrupo();
    $("titulo-asig").textContent = "Editar asignación";
    $("btn-cancelar-asig").hidden = false;
    $("form-asig").scrollIntoView({ behavior: "smooth" });
}

$("btn-cancelar-asig").addEventListener("click", () => {
    limpiarFormAsig();
    mensaje("");
});

$("form-asig").addEventListener("submit", async (e) => {
    e.preventDefault();
    const grupo = $("a-grupo").value;
    const esArea = grupo === "areas";
    const persona = $("a-persona").value;
    const cargo = $("a-cargo").value.trim();
    const area = $("a-area").value.trim();

    if (!persona) {
        mensaje("Elige una persona. Si no está en la lista, agrégala arriba.", "error");
        return;
    }
    if (esArea && !area) {
        mensaje("Escribe el área.", "error");
        return;
    }
    if (!esArea && !cargo) {
        mensaje("Escribe el cargo o el grado.", "error");
        return;
    }

    const datos = {
        persona_id: Number(persona),
        grupo,
        cargo: esArea ? null : cargo,
        area: esArea ? area : null,
        detalle: esArea ? ($("a-detalle").value.trim() || null) : null,
        orden: parseInt($("a-orden").value, 10) || 0
    };

    const boton = $("btn-guardar-asig");
    boton.disabled = true;
    try {
        const consulta = asigEditando
            ? db.from("personal_asignaciones").update(datos).eq("id", asigEditando.id)
            : db.from("personal_asignaciones").insert([datos]);
        await ejecutar(consulta);
        mensaje(asigEditando ? "Asignación actualizada." : "Asignación agregada.");
        limpiarFormAsig();
        cargarAsignaciones();
    } catch (error) {
        console.error(error);
        mensaje("No se pudo guardar: " + (error.message || "error desconocido"), "error");
    } finally {
        boton.disabled = false;
    }
});

function crearFilaAsig(a) {
    const fila = document.createElement("article");
    fila.className = "admin-row";

    const info = document.createElement("div");
    info.className = "admin-row-info";
    const meta = document.createElement("small");
    meta.textContent = a.grupo === "areas"
        ? (a.area || "") + (a.detalle ? " · " + a.detalle : "")
        : (a.cargo || "");
    const nombre = document.createElement("strong");
    nombre.textContent = a.personal ? a.personal.nombre : "(persona borrada)";
    info.append(meta, nombre);

    const acciones = document.createElement("div");
    acciones.className = "admin-row-actions";

    const bEditar = document.createElement("button");
    bEditar.type = "button";
    bEditar.className = "admin-btn admin-btn-small";
    bEditar.textContent = "Editar";
    bEditar.addEventListener("click", () => editarAsig(a));

    const bBorrar = document.createElement("button");
    bBorrar.type = "button";
    bBorrar.className = "admin-btn admin-btn-small admin-btn-danger";
    bBorrar.textContent = "Quitar";
    bBorrar.addEventListener("click", async () => {
        if (!confirm("¿Quitar esta asignación? La persona sigue en la lista de personas.")) return;
        try {
            await ejecutar(db.from("personal_asignaciones").delete().eq("id", a.id));
        } catch (error) {
            mensaje("No se pudo quitar: " + error.message, "error");
            return;
        }
        if (asigEditando && asigEditando.id === a.id) limpiarFormAsig();
        mensaje("Asignación quitada.");
        cargarAsignaciones();
    });

    acciones.append(bEditar, bBorrar);
    fila.append(info, acciones);
    return fila;
}

async function cargarAsignaciones() {
    const cont = $("lista-asig");
    try {
        const { data, error } = await db
            .from("personal_asignaciones")
            .select("*, personal ( nombre )")
            .order("orden", { ascending: true })
            .order("id", { ascending: true });
        if (error) throw error;

        cont.textContent = "";
        if (data.length === 0) {
            cont.textContent = "Todavía no hay asignaciones.";
            return;
        }

        Object.keys(NOMBRES_GRUPO).forEach(grupo => {
            const items = data.filter(a => a.grupo === grupo);
            if (items.length === 0) return;
            const titulo = document.createElement("h3");
            titulo.className = "admin-group-title";
            titulo.textContent = NOMBRES_GRUPO[grupo] + " (" + items.length + ")";
            cont.append(titulo);
            items.forEach(a => cont.append(crearFilaAsig(a)));
        });
    } catch (error) {
        console.error(error);
        cont.textContent = "No se pudo cargar la lista.";
    }
}

/* ---------- INICIO ---------- */

document.addEventListener("sesion-iniciada", async () => {
    await cargarPersonas();
    cargarAsignaciones();
});