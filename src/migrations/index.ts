import * as migration_20261219_181537_inicial from './20261219_181537_inicial';

export const migrations = [
  {
    up: migration_20261219_181537_inicial.up,
    down: migration_20261219_181537_inicial.down,
    name: '20261219_181537_inicial'
  },
];
