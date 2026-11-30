// Categorías oficiales de la galería. El panel mostrará estas mismas opciones.
const CATEGORIAS = [
    "Actividades académicas",
    "Eventos y celebraciones",
    "Nuestra escuela",
    "Deportes y recreación"
];

// Trae una página de fotos, de la más nueva a la más vieja (opcionalmente de una categoría)
async function obtenerFotos(pagina = 1, porPagina = 12, categoria = null) {
    const desde = (pagina - 1) * porPagina;
    const hasta = desde + porPagina - 1;

    let consulta = db.from("galeria").select("*", { count: "exact" });
    if (categoria) consulta = consulta.eq("categoria", categoria);

    const { data, error, count } = await consulta
        .order("fecha", { ascending: false })
        .order("created_at", { ascending: false })
        .range(desde, hasta);

    if (error) throw error;
    return { fotos: data, paginas: Math.ceil(count / porPagina) };
}

// Solo las categorías que tienen al menos una foto, en el orden oficial
async function obtenerCategorias() {
    const { data, error } = await db.from("galeria").select("categoria");
    if (error) throw error;
    const usadas = new Set(data.map(f => f.categoria).filter(Boolean));
    const oficiales = CATEGORIAS.filter(c => usadas.has(c));
    const otras = [...usadas].filter(c => !CATEGORIAS.includes(c)).sort();
    return [...oficiales, ...otras];
}