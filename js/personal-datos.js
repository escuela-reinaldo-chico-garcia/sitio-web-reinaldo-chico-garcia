// Trae todas las asignaciones con los datos de cada persona
async function obtenerPersonal() {
    const { data, error } = await db
        .from("personal_asignaciones")
        .select("id, grupo, cargo, area, detalle, orden, personal ( id, nombre, foto_url )")
        .order("orden", { ascending: true })
        .order("id", { ascending: true });
    if (error) throw error;
    return data;
}
