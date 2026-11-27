import * as migration_20261101_124910_initial from './20261101_124910_initial';
import * as migration_20261101_130939_add_home_theme from './20261101_130939_add_home_theme';
import * as migration_20261103_110724_add_skill_store from './20261103_110724_add_skill_store';
import * as migration_20261103_115039_add_skillhub_sync from './20261103_115039_add_skillhub_sync';
import * as migration_20261125_071313_android_app_releases from './20261125_071313_android_app_releases';
import * as migration_20261126_092652_download_settings from './20261126_092652_download_settings';

export const migrations = [
  {
    up: migration_20261101_124910_initial.up,
    down: migration_20261101_124910_initial.down,
    name: '20261101_124910_initial',
  },
  {
    up: migration_20261101_130939_add_home_theme.up,
    down: migration_20261101_130939_add_home_theme.down,
    name: '20261101_130939_add_home_theme',
  },
  {
    up: migration_20261103_110724_add_skill_store.up,
    down: migration_20261103_110724_add_skill_store.down,
    name: '20261103_110724_add_skill_store',
  },
  {
    up: migration_20261103_115039_add_skillhub_sync.up,
    down: migration_20261103_115039_add_skillhub_sync.down,
    name: '20261103_115039_add_skillhub_sync',
  },
  {
    up: migration_20261125_071313_android_app_releases.up,
    down: migration_20261125_071313_android_app_releases.down,
    name: '20261125_071313_android_app_releases',
  },
  {
    up: migration_20261126_092652_download_settings.up,
    down: migration_20261126_092652_download_settings.down,
    name: '20261126_092652_download_settings'
  },
];
