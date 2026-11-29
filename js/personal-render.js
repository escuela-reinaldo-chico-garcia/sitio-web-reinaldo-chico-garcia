function nombreDe(id) {
    const nombre = PERSONAS[id];
    if (!nombre) console.warn("Persona no encontrada en PERSONAS:", id);
    return nombre || id;
}

// Foto = assets/images/personal/<id>.jpg ; si no existe, muestra un ícono
function crearFoto(id, clase) {
    const contenedor = document.createElement("div");
    contenedor.className = clase;

    const img = document.createElement("img");
    img.src = FOTOS + id + ".jpg";
    img.alt = "Foto de " + nombreDe(id);
    img.loading = "lazy";
    img.onerror = () => {
        img.remove();
        const icono = document.createElement("i");
        icono.className = "bi bi-person-fill";
        icono.setAttribute("aria-hidden", "true");
        contenedor.append(icono);
    };

    contenedor.append(img);
    return contenedor;
}

function crearTarjetaPersona(item) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "staff-card";

    const nombre = document.createElement("h3");
    nombre.textContent = nombreDe(item.id);

    const cargo = document.createElement("p");
    cargo.textContent = item.cargo;

    tarjeta.append(crearFoto(item.id, "staff-photo"), nombre, cargo);
    return tarjeta;
}

function pintarLista(idContenedor, lista) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return;
    if (lista.length === 0) {
        const aviso = document.createElement("p");
        aviso.className = "staff-empty";
        aviso.textContent = "Información próximamente.";
        contenedor.append(aviso);
        return;
    }
    lista.forEach(item => contenedor.append(crearTarjetaPersona(item)));
}

function pintarAreas(lista) {
    const contenedor = document.getElementById("lista-areas");
    if (!contenedor) return;

    lista.forEach(item => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "area-card";

        const titulo = document.createElement("h3");
        titulo.textContent = item.area;
        tarjeta.append(titulo);

        const ul = document.createElement("ul");
        item.docentes.forEach(d => {
            const li = document.createElement("li");

            const texto = document.createElement("div");
            const nombre = document.createElement("strong");
            nombre.textContent = nombreDe(d.id);
            const detalle = document.createElement("span");
            detalle.textContent = " (" + d.detalle + ")";
            texto.append(nombre, detalle);

            li.append(crearFoto(d.id, "area-avatar"), texto);
            ul.append(li);
        });

        tarjeta.append(ul);
        contenedor.append(tarjeta);
    });
}

pintarLista("lista-autoridades", GRUPOS.autoridades);
pintarLista("lista-aula", GRUPOS.aula);
pintarLista("lista-tutores", GRUPOS.tutores);
pintarAreas(GRUPOS.areas);