import TheGround from '../sprites/The Ground v2-4.png';
import TheGroundAlpha from '../sprites/The Ground v2-4 Alpha.png';
import TheRoguelike from '../sprites/The Roguelike 1-15-16.png';
import TheRoguelikeAlpha from '../sprites/The Roguelike 1-15-16 Alpha.png';
import Map01 from '../maps/map1.json';

export default class Preload extends Phaser.Scene {

    constructor () {
        super("Preload");
    }

    preload () {
        this.load.spritesheet('TheGround', TheGround, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheGroundAlpha', TheGroundAlpha, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheRoguelike', TheRoguelike, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheRoguelikeAlpha', TheRoguelikeAlpha, { frameWidth: 16, frameHeight: 16 });
        this.load.tilemapTiledJSON('map01', Map01);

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