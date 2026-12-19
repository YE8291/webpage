import * as migration_20261219_181537_inicial from './20261219_181537_inicial';
import * as migration_20261219_184700_contenido from './20261219_184700_contenido';

export const migrations = [
  {
    up: migration_20261219_181537_inicial.up,
    down: migration_20261219_181537_inicial.down,
    name: '20261219_181537_inicial',
  },
  {
    up: migration_20261219_184700_contenido.up,
    down: migration_20261219_184700_contenido.down,
    name: '20261219_184700_contenido'
  },
];
