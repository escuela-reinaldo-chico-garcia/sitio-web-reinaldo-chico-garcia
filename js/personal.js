const FOTOS = "assets/images/personal/";


const PERSONAS = {
    "carmita-rodriguez": "Mgs. Carmita Rodríguez",
    "veronica-toledo": "Mgs. Verónica Toledo",
    "jessica-segarra": "Mgs. Jessica Segarra",
    "nelly-bueno": "Mgs. Nelly Bueno",
    "carmita-chicaiza": "Lic. Carmita Chicaiza",
    "anita-villa": "Mgs. Anita Villa",
    "jessica-coronel": "Lic. Jessica Coronel",
    "cecilia-illescas": "Mgs. Cecilia Illescas",
    "cristina-amaya": "Lic. Cristina Amaya",
    "fernando-vasquez": "Mgs. Fernando Vásquez",
    "hilda-pineda": "Mgs. Hilda Pineda",
    "maritza-solis": "Lic. Maritza Solís",
    "maria-jose-chica": "Mgs. María José Chica",
    "henri-solis": "Lic. Henri Solís",
    "cristian-bueno": "Lic. Cristian Bueno",
    "margot-criollo": "Mgs. Margot Criollo",
    "julio-pacheco": "Mgs. Julio Pacheco",
    "fanny-medina": "Mgs. Fanny Medina",
    "silvana-montero": "Mgs. Silvana Montero",
    "carlos-rodriguez": "Mgs. Carlos Rodríguez",
    "patricia-minga": "Mgs. Patricia Minga",
    "patricio-alvarracin": "Lic. Patricio Alvarracín",
    "pablo-vintimilla": "C.P.A. Pablo Vintimilla",
    "simon-toledo": "Lic. Simón Toledo",
    "paola-robles": "Lic. Paola Robles Montero",
    "janeth-cabrera": "Mgs. Janeth Cabrera",
    "fredy-vele": "Lic. Fredy Vele",
    "magaly-gutama": "Mgs. Magaly Gutama",
    "cinthia-bonete": "Mgs. Cinthia Bonete"
    
};

const GRUPOS = {
    // PENDIENTE: autoridades, por ejemplo { id: "nombre-apellido", cargo: "Directora" }
    autoridades: [],

    aula: [
        { id: "carmita-rodriguez", cargo: "Inicial 1" },
        { id: "veronica-toledo", cargo: "Inicial 2 A" },
        { id: "jessica-segarra", cargo: "Inicial 2 B" },
        { id: "nelly-bueno", cargo: "Primero A" },
        { id: "carmita-chicaiza", cargo: "Primero B" },
        { id: "anita-villa", cargo: "Segundo A" },
        { id: "jessica-coronel", cargo: "Segundo B" },
        { id: "cecilia-illescas", cargo: "Tercero A" },
        { id: "cristina-amaya", cargo: "Tercero B" },
        { id: "fernando-vasquez", cargo: "Cuarto A" },
        { id: "hilda-pineda", cargo: "Cuarto B" },
        { id: "maritza-solis", cargo: "Quinto A" },
        { id: "maria-jose-chica", cargo: "Quinto B" },
        { id: "henri-solis", cargo: "Sexto A" },
        { id: "cristian-bueno", cargo: "Sexto B" },
        { id: "margot-criollo", cargo: "Séptimo A" },
        { id: "julio-pacheco", cargo: "Séptimo B" }
    ],

    tutores: [
        { id: "fanny-medina", cargo: "Octavo A" },
        { id: "silvana-montero", cargo: "Octavo B" },
        { id: "carlos-rodriguez", cargo: "Noveno A" },
        { id: "patricia-minga", cargo: "Noveno B" },
        { id: "patricio-alvarracin", cargo: "Décimo A" },
        { id: "pablo-vintimilla", cargo: "Décimo B" }
    ],

    areas: [
        { area: "Lengua y Literatura", docentes: [
            { id: "fanny-medina", detalle: "8vos y 10mos" },
            { id: "patricia-minga", detalle: "9nos" } ] },
        { area: "Estudios Sociales", docentes: [
            { id: "patricia-minga", detalle: "8vos y 9no B" },
            { id: "pablo-vintimilla", detalle: "9no A y 10mos" } ] },
        { area: "Matemáticas", docentes: [
            { id: "pablo-vintimilla", detalle: "9nos" },
            { id: "silvana-montero", detalle: "8vos y 10mos" } ] },
        { area: "Ciencias Naturales", docentes: [
            { id: "simon-toledo", detalle: "8vos y 9nos" },
            { id: "paola-robles", detalle: "10mos" } ] },
        { area: "Inglés", docentes: [
            { id: "janeth-cabrera", detalle: "2dos, 3ros, 4tos, 5tos y 8vos" },
            { id: "carlos-rodriguez", detalle: "6tos, 7mos, 9nos y 10mos" } ] },
        { area: "Educación Física", docentes: [
            { id: "fredy-vele", detalle: "1ros a 7mos" },
            { id: "patricio-alvarracin", detalle: "8vos a 10mos" } ] },
        { area: "Educación Cultural y Artística (ECA)", docentes: [
            { id: "patricio-alvarracin", detalle: "8vos a 10mos" } ] },
        { area: "Orientación Vocacional y Profesional (OVP)", docentes: [
            { id: "simon-toledo", detalle: "8vos" },
            { id: "magaly-gutama", detalle: "9nos y 10mos" } ] },
        { area: "Animación a la Lectura", docentes: [
            { id: "simon-toledo", detalle: "8vos" },
            { id: "cinthia-bonete", detalle: "9nos y 10mos" } ] }
    ]
};