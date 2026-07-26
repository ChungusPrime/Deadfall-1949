import * as Phaser from 'phaser';
import Preload from './scenes/Preload';
import { GameScene } from './scenes/Game';
import { UIScene } from './scenes/UI';
import { Menu } from './scenes/Menu';

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    backgroundColor: '#000000',
    pixelArt: false,
    disableContextMenu: true,
    antialias: true,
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
