/* ===== HORARIOS ===== */
let horarioEditando = null;

function limpiarFormHorario() {
    horarioEditando = null;
    $("form-horario").reset();
    $("h-orden").value = 1;
    $("titulo-horario").textContent = "Nuevo horario";
    $("btn-cancelar-horario").hidden = true;
}

function editarHorario(h) {
    horarioEditando = h;
    $("h-nivel").value = h.nivel || "";
    $("h-jornada").value = h.jornada || "";
    $("h-ingreso").value = h.ingreso || "";
    $("h-salida").value = h.salida || "";
    $("h-orden").value = h.orden ?? 0;
    $("titulo-horario").textContent = "Editar horario";
    $("btn-cancelar-horario").hidden = false;
    $("form-horario").scrollIntoView({ behavior: "smooth" });
    $("h-nivel").focus();
}

$("btn-cancelar-horario").addEventListener("click", () => {
    limpiarFormHorario();
    mensaje("");
});

$("form-horario").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nivel = $("h-nivel").value.trim();
    if (!nivel) {
        mensaje("Escribe el nivel o grado.", "error");
        return;
    }

    const datos = {
        nivel,
        jornada: $("h-jornada").value.trim(),
        ingreso: $("h-ingreso").value.trim(),
        salida: $("h-salida").value.trim(),
        orden: parseInt($("h-orden").value, 10) || 0
    };

    const boton = $("btn-guardar-horario");
    boton.disabled = true;
    try {
        const consulta = horarioEditando
            ? db.from("horarios").update(datos).eq("id", horarioEditando.id)
            : db.from("horarios").insert([datos]);
        const { error } = await consulta;
        if (error) throw error;
        mensaje(horarioEditando ? "Horario actualizado." : "Horario agregado.");
        limpiarFormHorario();
        cargarHorarios();
    } catch (error) {
        console.error(error);
        mensaje("No se pudo guardar: " + (error.message || "error desconocido"), "error");
    } finally {
        boton.disabled = false;
    }
});

function crearFilaHorario(h) {
    const fila = document.createElement("article");
    fila.className = "admin-row";

    const info = document.createElement("div");
    info.className = "admin-row-info";
    const meta = document.createElement("small");
    meta.textContent = [h.jornada, h.ingreso && h.salida ? h.ingreso + " a " + h.salida : ""]
        .filter(Boolean).join(" · ") || "Sin horario";
    const nivel = document.createElement("strong");
    nivel.textContent = h.nivel;
    info.append(meta, nivel);

    const acciones = document.createElement("div");
    acciones.className = "admin-row-actions";

    const bEditar = document.createElement("button");
    bEditar.type = "button";
    bEditar.className = "admin-btn admin-btn-small";
    bEditar.textContent = "Editar";
    bEditar.addEventListener("click", () => editarHorario(h));

    const bBorrar = document.createElement("button");
    bBorrar.type = "button";
    bBorrar.className = "admin-btn admin-btn-small admin-btn-danger";
    bBorrar.textContent = "Borrar";
    bBorrar.addEventListener("click", async () => {
        if (!confirm("¿Borrar \"" + h.nivel + "\" de la tabla de horarios?")) return;
        const { error } = await db.from("horarios").delete().eq("id", h.id);
        if (error) { mensaje("No se pudo borrar: " + error.message, "error"); return; }
        if (horarioEditando && horarioEditando.id === h.id) limpiarFormHorario();
        mensaje("Horario borrado.");
        cargarHorarios();
    });

    acciones.append(bEditar, bBorrar);
    fila.append(info, acciones);
    return fila;
}

async function cargarHorarios() {
    const cont = $("lista-horarios");
    try {
        const filas = await obtenerHorarios();
        cont.textContent = "";
        if (filas.length === 0) {
            cont.textContent = "Todavía no hay horarios.";
            return;
        }
        filas.forEach(h => cont.append(crearFilaHorario(h)));
    } catch (error) {
        console.error(error);
        cont.textContent = "No se pudo cargar la lista.";
    }
}

/* ===== TEXTOS (nota de horarios y matrícula) ===== */
async function guardarConfig(clave, valor) {
    const { error } = await db.from("configuracion").upsert(
        [{ clave, valor, updated_at: new Date().toISOString() }],
        { onConflict: "clave" }
    );
    if (error) throw error;
}

async function cargarConfig() {
    try {
        const cfg = await obtenerConfig();
        $("h-nota").value = cfg.horarios_nota || "";
        $("m-pasos").value = cfg.matricula_pasos || "";
        $("m-fechas").value = cfg.matricula_fechas || "";
        $("m-nota").value = cfg.matricula_nota || "";
    } catch (error) {
        console.error(error);
        mensaje("No se pudieron cargar los textos de matrícula y horarios.", "error");
    }
}

$("form-nota").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
        await guardarConfig("horarios_nota", $("h-nota").value.trim());
        mensaje("Nota guardada.");
    } catch (error) {
        mensaje("No se pudo guardar: " + error.message, "error");
    }
});

$("form-matricula").addEventListener("submit", async (e) => {
    e.preventDefault();
    const boton = $("btn-guardar-matricula");
    boton.disabled = true;
    try {
        await guardarConfig("matricula_pasos", $("m-pasos").value.trim());
        await guardarConfig("matricula_fechas", $("m-fechas").value.trim());
        await guardarConfig("matricula_nota", $("m-nota").value.trim());
        mensaje("Información de matrícula guardada.");
    } catch (error) {
        console.error(error);
        mensaje("No se pudo guardar: " + (error.message || "error desconocido"), "error");
    } finally {
        boton.disabled = false;
    }
});

/* ===== REQUISITOS POR NIVEL ===== */
let requisitoEditando = null;

function limpiarFormRequisito() {
    requisitoEditando = null;
    $("form-requisito").reset();
    $("r-orden").value = 1;
    $("titulo-requisito").textContent = "Nuevos requisitos de un nivel";
    $("btn-cancelar-requisito").hidden = true;
}

function editarRequisito(r) {
    requisitoEditando = r;
    $("r-nivel").value = r.nivel || "";
    $("r-orden").value = r.orden ?? 0;
    $("r-texto").value = r.requisitos || "";
    $("titulo-requisito").textContent = "Editar requisitos";
    $("btn-cancelar-requisito").hidden = false;
    $("form-requisito").scrollIntoView({ behavior: "smooth" });
    $("r-nivel").focus();
}

$("btn-cancelar-requisito").addEventListener("click", () => {
    limpiarFormRequisito();
    mensaje("");
});

$("form-requisito").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nivel = $("r-nivel").value.trim();
    if (!nivel) {
        mensaje("Escribe el nivel.", "error");
        return;
    }

    const datos = {
        nivel,
        requisitos: $("r-texto").value.trim(),
        orden: parseInt($("r-orden").value, 10) || 0
    };

    const boton = $("btn-guardar-requisito");
    boton.disabled = true;
    try {
        const consulta = requisitoEditando
            ? db.from("requisitos_matricula").update(datos).eq("id", requisitoEditando.id)
            : db.from("requisitos_matricula").insert([datos]);
        const { error } = await consulta;
        if (error) throw error;
        mensaje(requisitoEditando ? "Requisitos actualizados." : "Requisitos agregados.");
        limpiarFormRequisito();
        cargarRequisitos();
    } catch (error) {
        console.error(error);
        mensaje("No se pudo guardar: " + (error.message || "error desconocido"), "error");
    } finally {
        boton.disabled = false;
    }
});

function crearFilaRequisito(r) {
    const fila = document.createElement("article");
    fila.className = "admin-row";

    const info = document.createElement("div");
    info.className = "admin-row-info";
    const meta = document.createElement("small");
    meta.textContent = lineas(r.requisitos).length + " requisitos";
    const nivel = document.createElement("strong");
    nivel.textContent = r.nivel;
    info.append(meta, nivel);

    const acciones = document.createElement("div");
    acciones.className = "admin-row-actions";

    const bEditar = document.createElement("button");
    bEditar.type = "button";
    bEditar.className = "admin-btn admin-btn-small";
    bEditar.textContent = "Editar";
    bEditar.addEventListener("click", () => editarRequisito(r));

    const bBorrar = document.createElement("button");
    bBorrar.type = "button";
    bBorrar.className = "admin-btn admin-btn-small admin-btn-danger";
    bBorrar.textContent = "Borrar";
    bBorrar.addEventListener("click", async () => {
        if (!confirm("¿Borrar los requisitos de \"" + r.nivel + "\"?")) return;
        const { error } = await db.from("requisitos_matricula").delete().eq("id", r.id);
        if (error) { mensaje("No se pudo borrar: " + error.message, "error"); return; }
        if (requisitoEditando && requisitoEditando.id === r.id) limpiarFormRequisito();
        mensaje("Requisitos borrados.");
        cargarRequisitos();
    });

    acciones.append(bEditar, bBorrar);
    fila.append(info, acciones);
    return fila;
}

async function cargarRequisitos() {
    const cont = $("lista-requisitos");
    try {
        const filas = await obtenerRequisitos();
        cont.textContent = "";
        if (filas.length === 0) {
            cont.textContent = "Todavía no hay requisitos cargados.";
            return;
        }
        filas.forEach(r => cont.append(crearFilaRequisito(r)));
    } catch (error) {
        console.error(error);
        cont.textContent = "No se pudo cargar la lista.";
    }
}

/* ===== INICIO ===== */
document.addEventListener("sesion-iniciada", () => {
    cargarHorarios();
    cargarConfig();
    cargarRequisitos();
});