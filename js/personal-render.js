function crearFoto(persona, clase) {
    const contenedor = document.createElement("div");
    contenedor.className = clase;

    const ponerIcono = () => {
        const icono = document.createElement("i");
        icono.className = "bi bi-person-fill";
        icono.setAttribute("aria-hidden", "true");
        contenedor.append(icono);
    };

    if (persona.foto_url) {
        const img = document.createElement("img");
        img.src = persona.foto_url;
        img.alt = "Foto de " + persona.nombre;
        img.loading = "lazy";
        img.onerror = () => { img.remove(); ponerIcono(); };
        contenedor.append(img);
    } else {
        ponerIcono();
    }
    return contenedor;
}

function crearTarjetaPersona(item) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "staff-card";

    const nombre = document.createElement("h3");
    nombre.textContent = item.personal.nombre;

    const cargo = document.createElement("p");
    cargo.textContent = item.cargo || "";

    tarjeta.append(crearFoto(item.personal, "staff-photo"), nombre, cargo);
    return tarjeta;
}

function pintarLista(idContenedor, items) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return;
    contenedor.textContent = "";

    if (items.length === 0) {
        const aviso = document.createElement("p");
        aviso.className = "staff-empty";
        aviso.textContent = "Información próximamente.";
        contenedor.append(aviso);
        return;
    }
    items.forEach(item => contenedor.append(crearTarjetaPersona(item)));
}

function pintarAreas(items) {
    const contenedor = document.getElementById("lista-areas");
    if (!contenedor) return;
    contenedor.textContent = "";

    if (items.length === 0) {
        const aviso = document.createElement("p");
        aviso.className = "staff-empty";
        aviso.textContent = "Información próximamente.";
        contenedor.append(aviso);
        return;
    }

    // Agrupa por área, en el orden en que aparecen
    const porArea = new Map();
    items.forEach(item => {
        const clave = item.area || "Otras áreas";
        if (!porArea.has(clave)) porArea.set(clave, []);
        porArea.get(clave).push(item);
    });

    porArea.forEach((docentes, area) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "area-card";

        const titulo = document.createElement("h3");
        titulo.textContent = area;
        tarjeta.append(titulo);

        const ul = document.createElement("ul");
        docentes.forEach(d => {
            const li = document.createElement("li");
            const texto = document.createElement("div");
            const nombre = document.createElement("strong");
            nombre.textContent = d.personal.nombre;
            texto.append(nombre);
            if (d.detalle) {
                const detalle = document.createElement("span");
                detalle.textContent = " (" + d.detalle + ")";
                texto.append(detalle);
            }
            li.append(crearFoto(d.personal, "area-avatar"), texto);
            ul.append(li);
        });
        tarjeta.append(ul);
        contenedor.append(tarjeta);
    });
}

async function cargarPersonal() {
    ["lista-autoridades", "lista-aula", "lista-tutores", "lista-areas"].forEach(id => {
        const c = document.getElementById(id);
        if (c) c.textContent = "Cargando...";
    });

    try {
        const items = await obtenerPersonal();
        const de = grupo => items.filter(i => i.grupo === grupo && i.personal);
        pintarLista("lista-autoridades", de("autoridades"));
        pintarLista("lista-aula", de("aula"));
        pintarLista("lista-tutores", de("tutores"));
        pintarAreas(de("areas"));
    } catch (error) {
        console.error(error);
        ["lista-autoridades", "lista-aula", "lista-tutores", "lista-areas"].forEach(id => {
            const c = document.getElementById(id);
            if (c) c.textContent = "No se pudo cargar la información. Intenta de nuevo más tarde.";
        });
    }
}

cargarPersonal();