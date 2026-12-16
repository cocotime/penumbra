import type { Messages } from './es.ts'

const scaleNote = '5 cm. If it does not measure 5 cm, print again at 100%, without fitting to the page.'

const markNames = {
  blank: 'Blank',
  dot: 'Dot',
  slash: 'Stroke /',
  backslash: 'Stroke \\',
  vertical: 'Vertical',
  horizontal: 'Horizontal',
  cross: 'Cross',
  star: 'Asterisk',
  fill: 'Solid',
}

export const en: Messages = {
  seo: {
    title: 'Turn your photo into a draw-by-numbers sheet | Penumbra',
    description:
      'Upload a photo and download a PDF to draw it by hand with a single pen, one cell at a time. Free, no sign-up, and your photo never leaves your device.',
    imageAlt: 'A sea otter, half photograph and half drawn with pen marks.',
  },
  language: 'Language',
  steps: { label: 'Steps', upload: 'Upload', crop: 'Crop', adjust: 'Adjust', download: 'Download' },
  back: 'Back',
  upload: {
    title: 'Turn your photo into a draw-by-numbers sheet for a single pen',
    intro:
      'Penumbra makes a gridded sheet for you to print. In each cell, draw the mark that goes with its number, and the picture gradually appears.',
    drop: 'Drop a photo here',
    dropNow: 'Let go of the photo',
    choose: 'Choose photo',
    camera: 'Take a photo',
    formats: 'JPEG, PNG or WebP',
    privacy: 'Your photo never leaves your device: everything is worked out in the browser.',
    tip: 'Portraits and objects with clear light and shadow and a plain background work best.',
    samples: 'Or try an example',
    demo: 'A sea otter: one half is the photograph and the other half is the same otter drawn with pen marks.',
    loading: 'Opening the photo…',
    errors: {
      heic: 'This browser cannot open HEIC photos. On an iPhone, go to Settings → Camera → Formats and choose “Most Compatible”, or export the photo as JPEG.',
      type: 'That file is not a JPEG, PNG or WebP photo.',
      decode: 'The photo could not be opened. The file may be damaged: try another one.',
    },
  },
  about: {
    howTitle: 'How to draw it',
    how: 'The sheet is a dotted grid with a number in each cell. Each number stands for a very simple mark, from light to dark:',
    result:
      'Seen from a distance, the marks blend into the light and shadow of the photo. The PDF also includes the solution, so you can see how it will turn out.',
    questionsTitle: 'Frequently asked questions',
    questions: [
      {
        question: 'Do I need to know how to draw?',
        answer: 'No. You only make dots and short strokes that join the dots of the grid. It is like painting by numbers, but with a pen.',
      },
      {
        question: 'What do I need?',
        answer: 'A printer and a black pen or fineliner of 0.3, 0.5 or 0.8 mm. Choose the width in the app, because the drawing is worked out for it.',
      },
      {
        question: 'How long does it take?',
        answer: 'It depends on the size of the cells. An A4 sheet with 5 mm cells has about 2,000 of them and takes around an hour. With 3 mm cells there is much more detail, but about 5,500 cells: some three hours, which you can spread over several sittings.',
      },
      {
        question: 'Which photos work best?',
        answer: 'Portraits, animals and objects with clear light and shadow and a plain background. Crop in close: small details get lost.',
      },
      {
        question: 'Is it free?',
        answer: 'Yes, with no sign-up, no ads and no watermarks. It is free software, and you can use the sheets however you like.',
      },
      {
        question: 'What happens to my photo?',
        answer: 'It is not uploaded anywhere. The browser does all the work on your device, and nobody else can see it.',
      },
    ],
  },
  samples: { otter: 'Sea otter', pearl: 'Girl with a Pearl Earring', wave: 'The Great Wave' },
  crop: {
    title: 'Crop the photo',
    hint: 'Drag to move the photo, and pinch or scroll to zoom. On a keyboard, use the arrow keys.',
    area: 'Photo crop',
    zoom: 'Zoom',
    rotate: 'Rotate 90°',
    next: 'Adjust the drawing',
  },
  adjust: {
    title: 'Adjust the drawing',
    original: 'Photo',
    drawing: 'Drawing',
    drawingAlt: (cols, rows) => `Preview of the finished drawing, ${cols} by ${rows} cells`,
    paperGroup: 'Paper and pen',
    toneGroup: 'Light and shadow',
    templateGroup: 'Template',
    paper: 'Paper',
    papers: { a4: 'A4', a3: 'A3', letter: 'Letter' },
    orientation: 'Orientation',
    orientations: { portrait: 'Portrait', landscape: 'Landscape' },
    cell: 'Cell size',
    pen: 'Pen width',
    testSheet: 'Download test sheet',
    testSheetHint: 'Not sure which size to choose? Try your pen on paper.',
    brightness: 'Brightness',
    contrast: 'Contrast',
    equalize: 'Enhance flat photos',
    equalizeHint: 'Spreads out the tones when the photo has little contrast.',
    dither: 'Smooth gradients',
    ditherHint: 'Mixes neighbouring marks to imitate the tones in between.',
    straight: 'Add | and — strokes',
    straightHint: 'They follow straight edges better, but there are two more marks to remember.',
    reset: 'Reset light and shadow',
    mode: 'What each cell shows',
    modes: { numbers: 'Numbers', ghost: 'Grey marks' },
    modeHints: {
      numbers: 'Like painting by numbers: the picture is a surprise until you draw it.',
      ghost: 'You only have to trace each mark. It is easier.',
    },
    next: 'Go to download',
  },
  facts: {
    grid: 'Grid',
    gridValue: (cols, rows) => `${cols} × ${rows} cells`,
    cell: 'Cell',
    pen: 'Pen',
    marks: 'Marks',
    time: 'Estimated time',
  },
  download: {
    title: 'Your sheet is ready',
    contents: 'The PDF has two pages: the template, with the marks explained at the top, and the solution.',
    pdf: 'Download PDF',
    png: 'Download solution as PNG',
    working: 'Preparing the file…',
    error: 'The file could not be created. Try larger cells or smaller paper.',
    legendTitle: 'What to draw in each cell',
    legendBlank: 'No number',
    printTitle: 'Before you draw',
    tips: (pen) => [
      'Print at 100% (or “actual size”), without fitting to the page.',
      'Measure the bar at the bottom: it must be exactly 5 cm.',
      `Use a ${pen} mm pen: the drawing is worked out for that width.`,
      'Start at the top, on the side away from your drawing hand, so you do not smudge the ink.',
    ],
  },
  footer: { source: 'Source code', license: 'Free software, AGPL-3.0 licence' },
  pdf: {
    solutionTitle: 'Solution',
    scaleNote,
    markNames,
  },
  testSheet: {
    title: 'Test sheet',
    instructions:
      'Print it at 100% and complete a piece of each grid with the pen you are going to use. Keep the smallest cell size that feels comfortable. On the left you trace the marks; on the right you draw the one that goes with each number:',
    markNames,
    scaleNote,
    cellLabel: (mm) => `${mm.toLocaleString('en')} mm cells`,
    timeLabel: (marks) => `${marks} marks in ______ min`,
  },
}
