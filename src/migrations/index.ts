import * as migration_20261219_181537_inicial from './20261219_181537_inicial';
import * as migration_20261219_184700_contenido from './20261219_184700_contenido';
import * as migration_20261219_231559_formularios from './20261219_231559_formularios';
import * as migration_20261221_235834_color_dorado from './20261221_235834_color_dorado';
import * as migration_20261222_005452_avisos_correo from './20261222_005452_avisos_correo';
import * as migration_20261224_205059_acceso_y_legal from './20261224_205059_acceso_y_legal';

export const migrations = [
  {
    up: migration_20261219_181537_inicial.up,
    down: migration_20261219_181537_inicial.down,
    name: '20261219_181537_inicial',
  },
  {
    up: migration_20261219_184700_contenido.up,
    down: migration_20261219_184700_contenido.down,
    name: '20261219_184700_contenido',
  },
  {
    up: migration_20261219_231559_formularios.up,
    down: migration_20261219_231559_formularios.down,
    name: '20261219_231559_formularios',
  },
  {
    up: migration_20261221_235834_color_dorado.up,
    down: migration_20261221_235834_color_dorado.down,
    name: '20261221_235834_color_dorado',
  },
  {
    up: migration_20261222_005452_avisos_correo.up,
    down: migration_20261222_005452_avisos_correo.down,
    name: '20261222_005452_avisos_correo',
  },
  {
    up: migration_20261224_205059_acceso_y_legal.up,
    down: migration_20261224_205059_acceso_y_legal.down,
    name: '20261224_205059_acceso_y_legal'
  },
];
