async function obtenerHorarios() {
    const { data, error } = await db
        .from("horarios")
        .select("*")
        .order("orden", { ascending: true })
        .order("id", { ascending: true });
    if (error) throw error;
    return data;
}

async function obtenerConfig() {
    const { data, error } = await db.from("configuracion").select("clave, valor");
    if (error) throw error;
    const cfg = {};
    data.forEach(f => { cfg[f.clave] = f.valor || ""; });
    return cfg;
}

// Cada línea de un texto se convierte en un elemento de lista
function lineas(texto) {
    return (texto || "").split("\n").map(l => l.trim()).filter(Boolean);
}

async function obtenerRequisitos() {
    const { data, error } = await db
        .from("requisitos_matricula")
        .select("*")
        .order("orden", { ascending: true })
        .order("id", { ascending: true });
    if (error) throw error;
    return data;
}