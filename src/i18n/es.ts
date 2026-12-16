import type { SheetTexts, TestSheetTexts } from '../render/pdf.ts'

const pdf: Omit<SheetTexts, 'facts'> = {
  solutionTitle: 'Solución',
  scaleNote: '5 cm. Si no mide 5 cm, imprime de nuevo al 100 %, sin ajustar a la página.',
  markNames: {
    blank: 'En blanco',
    dot: 'Punto',
    slash: 'Raya /',
    backslash: 'Raya \\',
    vertical: 'Vertical',
    horizontal: 'Horizontal',
    cross: 'Aspa',
    star: 'Asterisco',
    fill: 'Relleno',
  },
}

const testSheet: TestSheetTexts = {
  title: 'Hoja de prueba',
  instructions:
    'Imprímela al 100 % y completa un trozo de cada cuadrícula con el bolígrafo que vayas a usar. Quédate con el tamaño de celda más pequeño que te resulte cómodo. A la izquierda repasas las marcas; a la derecha dibujas la que corresponde a cada número:',
  markNames: pdf.markNames,
  scaleNote: pdf.scaleNote,
  cellLabel: (mm) => `Celda de ${mm.toLocaleString('es')} mm`,
  timeLabel: (marks) => `${marks} marcas en ______ min`,
}

export const es = {
  /** What search engines and link previews show. */
  seo: {
    title: 'Convierte tu foto en un dibujo por números | Penumbra',
    description:
      'Sube una foto y descarga un PDF para dibujarla a mano con un solo bolígrafo, celda a celda. Gratis, sin registro y sin que la foto salga de tu dispositivo.',
    imageAlt: 'Una nutria marina, mitad fotografía y mitad dibujada con marcas de bolígrafo.',
  },
  language: 'Idioma',
  steps: { label: 'Pasos', upload: 'Subir', crop: 'Encuadrar', adjust: 'Ajustar', download: 'Descargar' },
  back: 'Atrás',
  upload: {
    title: 'Convierte tu foto en un dibujo por números con un solo bolígrafo',
    intro:
      'Penumbra crea una lámina cuadriculada para imprimir. Dibuja en cada celda la marca que indica su número y la imagen irá apareciendo.',
    drop: 'Arrastra aquí una foto',
    dropNow: 'Suelta la foto',
    choose: 'Elegir foto',
    camera: 'Hacer una foto',
    formats: 'JPEG, PNG o WebP',
    privacy: 'La foto no sale de tu dispositivo: todo se calcula en el navegador.',
    tip: 'Funcionan mejor los retratos y objetos con luces y sombras claras y un fondo sencillo.',
    samples: 'O prueba con un ejemplo',
    demo: 'Una nutria marina: la mitad es la fotografía y la otra mitad, la misma nutria dibujada con marcas de bolígrafo.',
    loading: 'Abriendo la foto…',
    errors: {
      heic: 'Este navegador no puede abrir fotos HEIC. En el iPhone, ve a Ajustes → Cámara → Formatos y elige «Más compatible», o exporta la foto como JPEG.',
      type: 'Ese archivo no es una foto JPEG, PNG o WebP.',
      decode: 'No se ha podido abrir la foto. Puede que el archivo esté dañado: prueba con otra.',
    },
  },
  about: {
    howTitle: 'Cómo se dibuja',
    how: 'La lámina es una cuadrícula de puntos con un número en cada celda. Cada número es una marca muy sencilla, de más clara a más oscura:',
    result:
      'Vistas de lejos, las marcas se funden y forman las luces y las sombras de la foto. El PDF incluye también la solución, para que veas cómo quedará.',
    questionsTitle: 'Preguntas frecuentes',
    questions: [
      {
        question: '¿Hay que saber dibujar?',
        answer: 'No. Solo hay que hacer puntos y rayas cortas, uniendo los puntos de la cuadrícula. Es como pintar por números, pero con un bolígrafo.',
      },
      {
        question: '¿Qué necesito?',
        answer: 'Una impresora y un bolígrafo o rotulador negro de 0,3, 0,5 o 0,8 mm. Elige el grosor en la aplicación, porque el dibujo se calcula para él.',
      },
      {
        question: '¿Cuánto se tarda?',
        answer: 'Depende del tamaño de las celdas. Un A4 con celdas de 5 mm tiene unas 2.000 y lleva alrededor de una hora. Con celdas de 3 mm hay mucho más detalle, pero son unas 5.500: unas tres horas, que puedes repartir en varios ratos.',
      },
      {
        question: '¿Qué fotos quedan mejor?',
        answer: 'Retratos, animales y objetos con luces y sombras claras, y con un fondo sencillo. Encuadra de cerca: los detalles pequeños se pierden.',
      },
      {
        question: '¿Es gratis?',
        answer: 'Sí, sin registro, sin anuncios y sin marcas de agua. Es software libre, y puedes usar las láminas como quieras.',
      },
      {
        question: '¿Qué pasa con mi foto?',
        answer: 'No se sube a ningún sitio. El navegador hace todos los cálculos en tu dispositivo, y nadie más puede verla.',
      },
    ],
  },
  samples: { otter: 'Nutria marina', pearl: 'La joven de la perla', wave: 'La gran ola' },
  crop: {
    title: 'Encuadra la foto',
    hint: 'Arrastra para mover la foto y pellizca o usa la rueda para ampliar. Con el teclado, usa las flechas.',
    area: 'Encuadre de la foto',
    zoom: 'Ampliación',
    rotate: 'Girar 90°',
    next: 'Ajustar el dibujo',
  },
  adjust: {
    title: 'Ajusta el dibujo',
    original: 'Foto',
    drawing: 'Dibujo',
    drawingAlt: (cols: number, rows: number) => `Vista previa del dibujo terminado, de ${cols} por ${rows} celdas`,
    paperGroup: 'Papel y bolígrafo',
    toneGroup: 'Luces y sombras',
    templateGroup: 'Plantilla',
    paper: 'Papel',
    papers: { a4: 'A4', a3: 'A3', letter: 'Carta' },
    orientation: 'Orientación',
    orientations: { portrait: 'Vertical', landscape: 'Horizontal' },
    cell: 'Tamaño de celda',
    pen: 'Grosor del bolígrafo',
    testSheet: 'Descargar hoja de prueba',
    testSheetHint: '¿No sabes qué tamaño elegir? Prueba tu bolígrafo en papel.',
    brightness: 'Brillo',
    contrast: 'Contraste',
    equalize: 'Realzar fotos planas',
    equalizeHint: 'Reparte los tonos cuando la foto tiene poco contraste.',
    dither: 'Suavizar degradados',
    ditherHint: 'Mezcla marcas vecinas para imitar los tonos intermedios.',
    straight: 'Añadir rayas | y —',
    straightHint: 'Siguen mejor los bordes rectos, pero hay dos marcas más que recordar.',
    reset: 'Restablecer luces y sombras',
    mode: 'Qué aparece en cada celda',
    modes: { numbers: 'Números', ghost: 'Marcas en gris' },
    modeHints: {
      numbers: 'Como pintar por números: la imagen es una sorpresa hasta que la dibujas.',
      ghost: 'Solo hay que repasar cada marca. Es más fácil.',
    },
    next: 'Ir a la descarga',
  },
  facts: {
    grid: 'Cuadrícula',
    gridValue: (cols: number, rows: number) => `${cols} × ${rows} celdas`,
    cell: 'Celda',
    pen: 'Bolígrafo',
    marks: 'Marcas',
    time: 'Tiempo estimado',
  },
  download: {
    title: 'Tu lámina está lista',
    contents: 'El PDF tiene dos páginas: la plantilla, con las marcas explicadas arriba, y la solución.',
    pdf: 'Descargar PDF',
    png: 'Descargar solución en PNG',
    working: 'Preparando el archivo…',
    error: 'No se ha podido crear el archivo. Prueba con celdas más grandes o un papel más pequeño.',
    legendTitle: 'Qué dibujar en cada celda',
    legendBlank: 'Sin número',
    printTitle: 'Antes de dibujar',
    tips: (pen: string) => [
      'Imprime al 100 % (o «tamaño real»), sin ajustar a la página.',
      'Mide la barra del pie: debe tener 5 cm justos.',
      `Usa un bolígrafo o rotulador de ${pen} mm: el dibujo está calculado para ese grosor.`,
      'Empieza por arriba, del lado contrario a tu mano, para no emborronar la tinta.',
    ],
  },
  footer: { source: 'Código fuente', license: 'Software libre, licencia AGPL-3.0' },
  pdf,
  testSheet,
}

export type Messages = typeof es
