// Trae una página de noticias, de la más nueva a la más vieja
async function obtenerNoticias(pagina = 1, porPagina = 6, tipo = null) {
    const desde = (pagina - 1) * porPagina;
    const hasta = desde + porPagina - 1;

    let consulta = db.from("noticias").select("*", { count: "exact" });
    if (tipo) consulta = consulta.eq("tipo", tipo);

    const { data, error, count } = await consulta
        .order("fecha", { ascending: false })
        .order("created_at", { ascending: false })
        .range(desde, hasta);

    if (error) throw error;
    return { noticias: data, paginas: Math.ceil(count / porPagina) };
}

function formatearFecha(fecha) {
    if (!fecha) return "";
    const [anio, mes, dia] = fecha.split("-").map(Number);
    return new Date(anio, mes - 1, dia).toLocaleDateString("es-EC", {
        day: "numeric", month: "long", year: "numeric"
    });
}