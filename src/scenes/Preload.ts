import TheGround from '../sprites/The Ground v2-4.png';
import TheGroundAlpha from '../sprites/The Ground v2-4 Alpha.png';
import TheRoguelike from '../sprites/The Roguelike 1-15-16.png';
import TheRoguelikeAlpha from '../sprites/The Roguelike 1-15-16 Alpha.png';
import ItemSheet from '../sprites/items.png';
import Map01 from '../maps/map1.json';
import Map02 from '../maps/map2.json';
import Map03 from '../maps/map3.json';
import Map04 from '../maps/map4.json';
import Map05 from '../maps/map5.json';
import Map06 from '../maps/map6.json';
import Bazooka_Close_1 from '../audio/Bazooka Blast Close 001.wav';
import Bazooka_Close_2 from '../audio/Bazooka Blast Close 002.wav';
import Bazooka_Close_3 from '../audio/Bazooka Blast Close 003.wav';
import Bazooka_Close_4 from '../audio/Bazooka Blast Close 004.wav';
import Bazooka_Close_5 from '../audio/Bazooka Blast Close 005.wav';
import Pistol_Shot_A_1 from '../audio/9mm Full Size Pistol - Gunshot A 001.wav';
import Pistol_Shot_A_2 from '../audio/9mm Full Size Pistol - Gunshot A 002.wav';
import Pistol_Shot_A_3 from '../audio/9mm Full Size Pistol - Gunshot A 003.wav';
import Pistol_Shot_A_4 from '../audio/9mm Full Size Pistol - Gunshot A 004.wav';
import Pistol_Shot_A_5 from '../audio/9mm Full Size Pistol - Gunshot A 005.wav';
import Pistol_Shot_B_1 from '../audio/9mm Full Size Pistol - Gunshot B 001.wav';
import Pistol_Shot_B_2 from '../audio/9mm Full Size Pistol - Gunshot B 002.wav';
import Pistol_Shot_B_3 from '../audio/9mm Full Size Pistol - Gunshot B 003.wav';
import Pistol_Shot_B_4 from '../audio/9mm Full Size Pistol - Gunshot B 004.wav';
import Pistol_Shot_B_5 from '../audio/9mm Full Size Pistol - Gunshot B 005.wav';
import Rifle_Shot_A_1 from '../audio/7Mag Bolt Action Rifle - Gunshot A 001.wav';
import Rifle_Shot_A_2 from '../audio/7Mag Bolt Action Rifle - Gunshot A 002.wav';
import Rifle_Shot_A_3 from '../audio/7Mag Bolt Action Rifle - Gunshot A 003.wav';
import Rifle_Shot_A_4 from '../audio/7Mag Bolt Action Rifle - Gunshot A 004.wav';
import Rifle_Shot_A_5 from '../audio/7Mag Bolt Action Rifle - Gunshot A 005.wav';
import MenuTheme from '../audio/OrchAmbient Retribution Main.wav';
import WorldMap from '../maps/world_image.png';
import Map1Color from '../maps/map1.png';
import Map1Image from '../maps/overview-detailed/map1.png';
import Map2Image from '../maps/overview-detailed/map2.png';
import Map3Image from '../maps/overview-detailed/map3.png';
import Map4Image from '../maps/overview-detailed/map4.png';
import Map5Image from '../maps/overview-detailed/map5.png';
import Map6Image from '../maps/overview-detailed/map6.png';
import MapOutskirts1Image from '../maps/overview-detailed/map_outskirts_1.png';
import MapOutskirts2Image from '../maps/overview-detailed/map_outskirts_2.png';
import MapOutskirts3Image from '../maps/overview-detailed/map_outskirts_3.png';
import MapOutskirts4Image from '../maps/overview-detailed/map_outskirts_4.png';
import MapOutskirts5Image from '../maps/overview-detailed/map_outskirts_5.png';
import Click1 from '../audio/Old PC Key A.wav';
import Click2 from '../audio/Old PC Key B.wav';
import Click3 from '../audio/Old PC Key C.wav';
import Click4 from '../audio/Old PC Key D.wav';
import Click5 from '../audio/Old PC Key E.wav';
import Padlock from '../sprites/padlock.png';
import Checkbox from '../sprites/check-mark.png';
import BitCountGrid from '../fonts/BitcountGridSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf';
import BitCount from '../fonts/BitcountSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf';
import Handjet from '../fonts/Handjet-VariableFont_ELGR,ELSH,wght.ttf';
import Silkscreen from '../fonts/Silkscreen-Regular.ttf';
import Sixtyfour from '../fonts/Sixtyfour-Regular-VariableFont_BLED,SCAN.ttf';
import Explosion from '../sprites/293.png';

export default class Preload extends Phaser.Scene {

    constructor () {
        super("Preload");
    }

    preload () {
        this.load.spritesheet('TheGround', TheGround, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheGroundAlpha', TheGroundAlpha, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheRoguelike', TheRoguelike, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('TheRoguelikeAlpha', TheRoguelikeAlpha, { frameWidth: 16, frameHeight: 16 });
        this.load.spritesheet('Items', ItemSheet, { frameWidth: 32, frameHeight: 32 });
        this.load.spritesheet('Explosion', Explosion, { frameWidth: 64, frameHeight: 64 });

        this.load.image('padlock', Padlock);
        this.load.image('checkbox', Checkbox);

        this.load.tilemapTiledJSON('Map_01', Map01);
        this.load.tilemapTiledJSON('Map_02', Map02);
        this.load.tilemapTiledJSON('Map_03', Map03);
        this.load.tilemapTiledJSON('Map_04', Map04);
        this.load.tilemapTiledJSON('Map_05', Map05);
        this.load.tilemapTiledJSON('Map_06', Map06);

        this.load.font('BitCountGrid', BitCountGrid);
        this.load.font('BitCount', BitCount);
        this.load.font('Handjet', Handjet);
        this.load.font('Silkscreen', Silkscreen);
        this.load.font('Sixtyfour', Sixtyfour);

        // Map images
        this.load.image('WorldMap', WorldMap);
        this.load.image('Map1Image', Map1Image);
        this.load.image('Map2Image', Map2Image);
        this.load.image('Map3Image', Map3Image);
        this.load.image('Map4Image', Map4Image);
        this.load.image('Map5Image', Map5Image);
        this.load.image('Map6Image', Map6Image);

        this.load.image('Map1Color', Map1Color);

        this.load.image('MapOutskirts1Image', MapOutskirts1Image);
        this.load.image('MapOutskirts2Image', MapOutskirts2Image);
        this.load.image('MapOutskirts3Image', MapOutskirts3Image);
        this.load.image('MapOutskirts4Image', MapOutskirts4Image);
        this.load.image('MapOutskirts5Image', MapOutskirts5Image);

        this.load.audio('MenuTheme', [MenuTheme]);

        this.load.audio('Bazooka_Close_1', [Bazooka_Close_1]);
        this.load.audio('Bazooka_Close_2', [Bazooka_Close_2]);
        this.load.audio('Bazooka_Close_3', [Bazooka_Close_3]);
        this.load.audio('Bazooka_Close_4', [Bazooka_Close_4]);
        this.load.audio('Bazooka_Close_5', [Bazooka_Close_5]);

        this.load.audio('Pistol_Shot_A_1', [Pistol_Shot_A_1]);
        this.load.audio('Pistol_Shot_A_2', [Pistol_Shot_A_2]);
        this.load.audio('Pistol_Shot_A_3', [Pistol_Shot_A_3]);
        this.load.audio('Pistol_Shot_A_4', [Pistol_Shot_A_4]);
        this.load.audio('Pistol_Shot_A_5', [Pistol_Shot_A_5]);

        this.load.audio('Pistol_Shot_B_1', [Pistol_Shot_B_1]);
        this.load.audio('Pistol_Shot_B_2', [Pistol_Shot_B_2]);
        this.load.audio('Pistol_Shot_B_3', [Pistol_Shot_B_3]);
        this.load.audio('Pistol_Shot_B_4', [Pistol_Shot_B_4]);
        this.load.audio('Pistol_Shot_B_5', [Pistol_Shot_B_5]);

        this.load.audio('Rifle_Shot_A_1', [Rifle_Shot_A_1]);
        this.load.audio('Rifle_Shot_A_2', [Rifle_Shot_A_2]);
        this.load.audio('Rifle_Shot_A_3', [Rifle_Shot_A_3]);
        this.load.audio('Rifle_Shot_A_4', [Rifle_Shot_A_4]);
        this.load.audio('Rifle_Shot_A_5', [Rifle_Shot_A_5]);

        this.load.audio('Click_1', [Click1]);
        this.load.audio('Click_2', [Click2]);
        this.load.audio('Click_3', [Click3]);
        this.load.audio('Click_4', [Click4]);
        this.load.audio('Click_5', [Click5]);

        let LoadingText = this.add.text(this.scale.width / 2, this.scale.height / 2, "Loading...", { 
            fontSize: 32,
            fontFamily: "Augusta",
            align: "center"
        }).setOrigin(0.5);

        this.anims.create({
            key: "explosion-1", 
            frames: this.anims.generateFrameNumbers('Explosion', { start: 0, end: 8 }),
            frameRate: 8,
            repeat: 0
        });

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
        this.scene.start("Menu", { showSplash: true });
    }

}