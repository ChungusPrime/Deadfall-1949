export class UIScene extends Phaser.Scene {
    private timeElapsed: number = 0;
    private dayTimeText!: Phaser.GameObjects.Text;

    constructor() {
        super({ key: 'UI' });
    }

    create(): void {
        this.add.rectangle(0, 0, 200, 50, 0x000000, 0.5).setOrigin(0);
        this.dayTimeText = this.add.text(10, 10, 'Day/Time:', { fontSize: '20px', color: '#ffffff' });
        this.timeElapsed = 0;
    }

    update(_time: number, delta: number): void {
        this.timeElapsed += delta;
        const totalSeconds = Math.floor(this.timeElapsed / 1000);
        let hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        const minutesStr = String(minutes).padStart(2, '0');
        this.dayTimeText.setText(`Day 1, ${hours}:${minutesStr} ${ampm}`);
    }
}
