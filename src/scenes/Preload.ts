import TheGround from '../sprites/The Ground v2-4.png';
import TheGroundAlpha from '../sprites/The Ground v2-4 Alpha.png';
import TheRoguelike from '../sprites/The Roguelike 1-15-16.png';
import TheRoguelikeAlpha from '../sprites/The Roguelike 1-15-16 Alpha.png';
import Map01 from '../maps/map1.json';

import Shot1 from '../audio/Bazooka Blast Close 001.wav';
import Shot2 from '../audio/Bazooka Blast Close 002.wav';
import Shot3 from '../audio/Bazooka Blast Close 003.wav';
import Shot4 from '../audio/Bazooka Blast Close 004.wav';
import Shot5 from '../audio/Bazooka Blast Close 005.wav';

import WorldMap from '../maps/world_image.png';

import Map1Image from '../maps/map1-export.png';
import Map2Image from '../maps/map2-export.png';
import MapOutskirts1Image from '../maps/map_outskirts_1-export.png';

export default class Preload extends Phaser.Scene {

    constructor () {
        super("Preload");
    }

    preload () {
        this.load.spritesheet('TheGround', TheGround, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheGroundAlpha', TheGroundAlpha, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheRoguelike', TheRoguelike, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheRoguelikeAlpha', TheRoguelikeAlpha, { frameWidth: 16, frameHeight: 16 });
        this.load.tilemapTiledJSON('Map_01', Map01);

        // Map images
        this.load.image('WorldMap', WorldMap);
        this.load.image('Map1Image', Map1Image);
        this.load.image('Map2Image', Map2Image);
        this.load.image('MapOutskirts1Image', MapOutskirts1Image);


        this.load.audio('shot1', [Shot1]);
        this.load.audio('shot2', [Shot2]);
        this.load.audio('shot3', [Shot3]);
        this.load.audio('shot4', [Shot4]);
        this.load.audio('shot5', [Shot5]);

        let LoadingText = this.add.text(this.scale.width / 2, this.scale.height / 2, "Loading...", { 
            fontSize: 32,
            fontFamily: "Augusta",
            align: "center"
        }).setOrigin(0.5);

        const loadingBarBackground = this.add.graphics();
        loadingBarBackground.fillStyle(0x707070, 1);
        loadingBarBackground.fillRect(LoadingText.getBottomLeft().x - 75, LoadingText.getBottomLeft().y + 30, 250, 25);

        const loadingBar = this.add.graphics();
        this.load.on("progress", (value: any) => {
            loadingBar.clear();
            loadingBar.fillStyle(0xffffff, 1);
            loadingBar.fillRect(LoadingText.getBottomLeft().x - 75, LoadingText.getBottomLeft().y + 30, 250 * value, 25);
        });

        this.load.on("complete", (value: any) => {
            loadingBar.destroy();
        });
    }

    create () {
        this.scene.start("Menu");
    }

}