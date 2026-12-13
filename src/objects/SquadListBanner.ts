import { Squad } from "./Squad";
import { VeterancySpriteMap, DefaultUIStyle } from "../utils";

class SquadListBanner extends Phaser.GameObjects.Container {
    private background: Phaser.GameObjects.Rectangle;
    private veterancy_sprite: Phaser.GameObjects.Sprite;
    private squad_type_text: Phaser.GameObjects.Text;
    private squad_health_text: Phaser.GameObjects.Text;
    constructor(scene: Phaser.Scene, x: number, y: number, squad: Squad, width: number = 195) {
        super(scene, x, y);
        this.background = scene.add.rectangle(0, 0, width, 30, 0x000000, 0.75).setOrigin(0, 0).setStrokeStyle(1, 0xffffff, 1).setInteractive({ useHandCursor: true }).on('pointerdown', () => { squad.select() });
        this.veterancy_sprite = scene.add.sprite(this.background.getTopLeft().x + 2, this.background.getTopLeft().y + 7, 'TheRoguelikeAlpha', VeterancySpriteMap[squad.Veterancy]).setOrigin(0, 0.5).setDisplaySize(16, 16);
        this.squad_type_text = scene.add.text(this.veterancy_sprite.getRightCenter().x + 4, this.veterancy_sprite.getRightCenter().y, `${squad.SquadType}`, DefaultUIStyle).setOrigin(0, 0.5);
        this.squad_health_text = scene.add.text(this.squad_type_text.getBottomLeft().x, this.squad_type_text.getBottomLeft().y + 3, ``, DefaultUIStyle).setOrigin(0, 0.5);
        const totalhealth = squad.members.reduce((sum, member) => sum + member.maxHealth, 0);
        const currenthealth = squad.members.reduce((sum, member) => sum + member.health, 0);
        this.squad_health_text.setText(`${currenthealth} / ${totalhealth}`);
        this.add([this.background, this.veterancy_sprite, this.squad_type_text, this.squad_health_text]);
        scene.add.existing(this);
    }
}

export default SquadListBanner;