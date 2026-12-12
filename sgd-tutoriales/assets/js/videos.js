// Cada video: [archivo (sin .mp4), título, categoría]
const CATEGORIAS = {
  elaboracion: { nombre: 'Elaboración', icono: 'i-documento' },
  atencion:    { nombre: 'Recepción y atención', icono: 'i-bandeja' },
  firma:       { nombre: 'Firma y visto bueno', icono: 'i-firma' },
  gestion:     { nombre: 'Seguimiento y gestión', icono: 'i-seguimiento' }
};

const VIDEOS = [
  ['01-crear-emitir-proveido',    'Crear y emitir un proveído',               'elaboracion'],
  ['02-regresar-a-proyecto',      'Regresar un documento a proyecto',         'elaboracion'],
  ['03-corregir-antes-de-firmar', 'Corregir un documento antes de firmarlo',  'elaboracion'],
  ['04-generar-enviar-despacho',  'Generar y enviar a despacho',              'elaboracion'],
  ['05-editar-regenerar',         'Editar o regenerar el documento',          'elaboracion'],
  ['06-recibir-documento',        'Recibir un documento',                     'atencion'],
  ['07-responder-derivar',        'Responder o derivar un documento',         'atencion'],
  ['08-observar-archivar',        'Observar o archivar un documento',         'atencion'],
  ['09-deshacer-accion',          'Deshacer una acción',                      'gestion'],
  ['10-visto-bueno',              'Pedir y dar un visto bueno',               'firma'],
  ['11-adjuntar-anexos',          'Adjuntar anexos - SGD v3.0',                'elaboracion'],
  ['12-referencias-expediente',   'Referencias y expediente - SGD v3.0',       'gestion'],
  ['13-cambiar-oficina',          'Cambiar de oficina',                       'gestion'],
  ['14-seguimiento-documento',    'Seguimiento de un documento',              'gestion'],
  ['15-tramite-prioridad',        'Trámite, prioridad e indicaciones',        'atencion'],
  ['16-atender-en-plazo',         'Atender en plazo',                         'atencion'],
  ['17-certificado-firma',        'Elegir tu certificado de firma',           'firma']
].map(([archivo, titulo, categoria], i) => ({ id: archivo, numero: i + 1, archivo, titulo, categoria }));
