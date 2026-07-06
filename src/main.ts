import * as Phaser from 'phaser';
import Preload from './scenes/Preload';
import { GameScene } from './scenes/Game';
import { UIScene } from './scenes/UI';

const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1280,
    height: 720,
    backgroundColor: '#1a1a2e',
    pixelArt: true,
    disableContextMenu: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { x: 0, y: 0 },
            debug: true,
        },
    },
    scene: [Preload, GameScene, UIScene],
};

new Phaser.Game(config);
