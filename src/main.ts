import * as Phaser from 'phaser';
import Preload from './scenes/Preload';
import { GameScene } from './scenes/Game';
import { UIScene } from './scenes/UI';
import { Menu } from './scenes/Menu';
import { displayVersion } from './version';

const buildVersionElement = document.getElementById('build-version');
if (!buildVersionElement) {
    throw new Error('Build version element was not found.');
}
buildVersionElement.textContent = displayVersion;

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game',
    width: 1280,
    height: 800,
    backgroundColor: '#000000',
    pixelArt: true,
    disableContextMenu: true,
    antialias: false,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: true,
        },
    },
    scene: [Preload, Menu, GameScene, UIScene],
};

new Phaser.Game(config);

//.\tmxrasterizer "D:\code\Deadfall1949\src\maps\worldmap.world" "D:\code\Deadfall1949\src\maps\world_image.png"
