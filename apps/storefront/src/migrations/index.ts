import * as migration_20261105_144453_initial_schema from './20261105_144453_initial_schema';
import * as migration_20261216_035406_testimonials from './20261216_035406_testimonials';

export const migrations = [
  {
    up: migration_20261105_144453_initial_schema.up,
    down: migration_20261105_144453_initial_schema.down,
    name: '20261105_144453_initial_schema',
  },
  {
    up: migration_20261216_035406_testimonials.up,
    down: migration_20261216_035406_testimonials.down,
    name: '20261216_035406_testimonials'
  },
];
