type ProjectStory = {
    title: string;
    category: string;
    image: string;
    alt: string;
    construction: string;
    // Coordinates use a 360 × 240 reference frame for the 3:2 photographs.
    focus: number;
    points: [x: number, y: number, label: string, text: string][];
    headline: string;
    idea: string;
    services: [slug: string, label: string][];
};

const projects = {
    listones: {
        title: 'Casa Umbral',
        category: 'Revestimiento de listones',
        image: '/images/interior-listones.webp',
        alt: 'Listones verticales de madera rodean un paso abierto a una estancia soleada.',
        construction: '/images/obra-listones.webp',
        focus: 250,
        points: [
            [188, 81, 'Ritmo de los listones', 'La separación regular de los listones crea una línea de sombra entre cada pieza.'],
            [254, 121, 'Paso integrado', 'El marco se alinea con los listones. Sobre el dintel, la madera mantiene la misma separación.'],
            [325, 77, 'Luz lateral', 'La luz que entra de lado acentúa la veta y el relieve de la madera.'],
        ],
        headline: 'Una puerta que se funde con la pared.',
        idea: 'El despiece empieza en el hueco de paso. Al prolongar las líneas de madera sobre la puerta, el ojo sigue el ritmo de los listones hasta la habitación del fondo. La pared oscura deja que la luz dibuje el relieve.',
        services: [['reformas-interiores', 'Reformas interiores'], ['pintura', 'Pintura'], ['pladur-techos', 'Pladur']],
    },
    cocina: {
        title: 'Cocina Oliva',
        category: 'Reforma de cocina',
        image: '/images/cocina-oliva.webp',
        alt: 'Cocina en L con frentes verde oliva, encimera clara y fregadero bajo la ventana.',
        construction: '/images/obra-cocina.webp',
        focus: 161,
        points: [
            [130, 85, 'Luz natural', 'Frente a la ventana, la zona de lavado aprovecha la luz del patio.'],
            [212, 161, 'Almacenaje', 'Los cajones bajo la encimera dejan los utensilios a mano y la superficie libre.'],
            [282, 143, 'Encimera en L', 'El giro de la encimera conecta el fregadero con la zona de cocción.'],
        ],
        headline: 'La ventana marca el sitio.',
        idea: 'El fregadero queda justo bajo la ventana. Desde ahí, la encimera gira hasta la placa y deja libre el tramo central para preparar la comida. Los cajones bajos permiten prescindir de armarios altos junto a la luz del patio.',
        services: [['reformas-interiores', 'Reformas interiores'], ['fontaneria', 'Fontanería'], ['electricidad', 'Electricidad']],
    },
    bano: {
        title: 'Baño Caliza',
        category: 'Reforma de baño',
        image: '/images/proyecto-bano.webp',
        alt: 'Ducha abierta con hornacina, mampara de vidrio y mueble de madera bajo un lavabo de piedra.',
        construction: '/images/obra-bano.webp',
        focus: 185,
        points: [
            [113, 90, 'Hornacina', 'El hueco en la pared deja espacio para los productos sin añadir una balda al paso.'],
            [160, 122, 'Mampara', 'El vidrio transparente separa la ducha sin interrumpir la luz de la ventana.'],
            [232, 153, 'Mueble de lavabo', 'La madera contrasta con la piedra clara y la balda inferior mantiene las toallas a mano.'],
        ],
        headline: 'Más luz en la ducha.',
        idea: 'La ventana está al otro lado del lavabo. Un único paño de vidrio permite que la luz cruce el baño hasta la ducha. En la pared del fondo, una hornacina aprovecha el espesor del tabique para guardar los productos.',
        services: [['reformas-interiores', 'Reformas interiores'], ['fontaneria', 'Fontanería'], ['pladur-techos', 'Pladur']],
    },
    'vivienda-centro': {
        title: 'Casa Patio',
        category: 'Reforma integral de vivienda',
        image: '/images/proyecto-carpinteria.webp',
        alt: 'Pasillo de pared verde mate con una puerta de madera y arcos abiertos hacia el patio.',
        construction: '/images/obra-centro.webp',
        focus: 206,
        points: [
            [103, 101, 'Pintura', 'El tono mate de la pared recoge la luz del pasillo sin producir reflejos intensos.'],
            [171, 75, 'Carpintería', 'El marco de madera da continuidad al recorrido entre las habitaciones.'],
            [221, 154, 'Pavimento', 'El suelo continuo une visualmente las estancias a través de los pasos abiertos.'],
        ],
        headline: 'Ver el patio desde la entrada.',
        idea: 'Desde el recibidor se ven tres estancias y, al fondo, la vegetación del patio. Los pasos se alinean para conservar esa vista. Un mismo pavimento claro recorre la casa y recoge la luz que llega desde el último arco.',
        services: [['reformas-interiores', 'Reformas interiores'], ['pintura', 'Pintura'], ['pladur-techos', 'Pladur']],
    },
    'oficina-corporativa': {
        title: 'Estudio Sur',
        category: 'Adecuación de oficina',
        image: '/images/estudio-cordoba.webp',
        alt: 'Estudio con sala acristalada a la izquierda, techo de listones y dos mesas de trabajo.',
        construction: '/images/obra-estudio.webp',
        focus: 167,
        points: [
            [130, 56, 'Luz integrada', 'Las luminarias siguen la dirección de los listones y dejan despejada la superficie de las mesas.'],
            [60, 110, 'Sala de reuniones', 'El vidrio separa la mesa de reuniones del estudio y lleva hasta ella la luz de la fachada.'],
            [200, 105, 'Pared de fondo', 'El acabado mate suaviza la luz lateral y sirve de fondo a las muestras y las maquetas.'],
        ],
        headline: 'Una sala de reuniones sin perder la luz.',
        idea: 'Las mesas ocupan la franja junto a los ventanales. Al otro lado, la sala de reuniones recibe luz a través de una división de vidrio. Dos líneas de luz entre los listones acompañan la zona de trabajo al caer la tarde.',
        services: [['reformas-interiores', 'Reformas interiores'], ['electricidad', 'Electricidad'], ['pladur-techos', 'Techos']],
    },
    'fachada-sate': {
        title: 'Casa Alba',
        category: 'Fachada con sistema SATE',
        image: '/images/fachada-sate.webp',
        alt: 'Fachada clara con dos balcones, lamas de madera y sombras de olivo.',
        construction: '/images/obra-fachada.webp',
        focus: 202,
        points: [
            [95, 119, 'Aislamiento exterior', 'Bajo el revestimiento claro, los paneles de aislamiento cubren el muro por el exterior.'],
            [174, 76, 'Encuentro con la ventana', 'En el contorno del hueco, el revestimiento cambia de plano hasta llegar a la carpintería.'],
            [218, 112, 'Lamas de madera', 'Las lamas verticales filtran el sol y marcan la profundidad de la ventana.'],
        ],
        headline: 'Lo que hay bajo el acabado.',
        idea: 'La fachada cambia de espesor al incorporar el aislamiento exterior. Por eso el proyecto empieza en las ventanas. El contorno de cada hueco, los vierteaguas y las contraventanas se resuelven antes de aplicar el revestimiento claro.',
        services: [['aislamiento-acabados', 'Fachadas y SATE'], ['pintura', 'Pintura exterior']],
    },
} satisfies Record<string, ProjectStory>;

export type ProjectId = keyof typeof projects;
export const stories: Record<ProjectId, ProjectStory> = projects;
export const projectOrder = Object.keys(stories) as ProjectId[];
