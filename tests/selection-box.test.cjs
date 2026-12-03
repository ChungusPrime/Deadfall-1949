const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

class Unit {
    constructor(x, y, squad, properties = {}) {
        Object.assign(this, { x, y, squad, active: true, visible: true, Alive: true }, properties);
    }
    getCenter() { return { x: this.x, y: this.y }; }
}

const logs = [];
const moduleStub = { exports: {} };
const code = ts.transpileModule(readFileSync(path.resolve(__dirname, '..', 'src', 'scenes', 'Game.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
}).outputText;
vm.runInNewContext(code, {
    module: moduleStub, exports: moduleStub.exports,
    require: name => name === '../objects/Unit' ? { Unit } : {},
    Phaser: { Scene: class {} },
    console: { log: (...args) => logs.push(args) }
});
const { GameScene } = moduleStub.exports;

function fixture(units = []) {
    logs.length = 0;
    const box = {
        setPosition(x, y) { this.x = x; this.y = y; return this; },
        setSize(width, height) { this.width = width; this.height = height; return this; },
        setVisible(visible) { this.visible = visible; return this; }
    };
    const scene = Object.assign(Object.create(GameScene.prototype), {
        cameras: { main: { getWorldPoint: (x, y) => ({ x: x / 2 + 100, y: y / 2 + 200 }) } },
        selectionBox: box, selectionDrag: null, Units: { getChildren: () => units }
    });
    const pointer = { x: 0, y: 0, wasCanceled: false, leftButtonReleased: () => true };
    return { scene, box, pointer };
}

test('dragging in either direction logs each visible living friendly squad once', () => {
    const a = { Hostile: false };
    const b = { Hostile: false };
    const enemy = { Hostile: true };
    const hidden = { Hostile: false };
    const dead = { Hostile: false };
    const inactive = { Hostile: false };
    const outside = { Hostile: false };
    const units = [
        new Unit(102, 202, a), new Unit(103, 203, a), new Unit(108, 208, b),
        new Unit(105, 205, enemy), new Unit(105, 205, hidden, { visible: false }),
        new Unit(105, 205, dead, { Alive: false }), new Unit(105, 205, inactive, { active: false }),
        new Unit(111, 211, outside)
    ];
    for (const reverse of [false, true]) {
        const { scene, box, pointer } = fixture(units);
        pointer.x = pointer.y = reverse ? 20 : 0;
        scene.startSelectionDrag(pointer);
        pointer.x = pointer.y = reverse ? 0 : 20;
        scene.updateSelectionDrag(pointer);
        assert.deepEqual([box.x, box.y, box.width, box.height, box.visible], [100, 200, 10, 10, true]);
        scene.finishSelectionDrag(pointer);
        assert.equal(box.visible, false);
        assert.equal(logs.length, 1);
        assert.deepEqual(Array.from(logs[0][1]), [a, b]);
    }
});

test('clicks, other pointer releases and cancellation do not log a selection', () => {
    const { scene, box, pointer } = fixture();
    scene.startSelectionDrag(pointer);
    pointer.x = 2;
    scene.finishSelectionDrag(pointer);
    assert.equal(logs.length, 0);

    scene.startSelectionDrag(pointer);
    pointer.x = 20;
    scene.updateSelectionDrag(pointer);
    scene.finishSelectionDrag({ ...pointer });
    assert.equal(box.visible, true);
    pointer.leftButtonReleased = () => false;
    scene.finishSelectionDrag(pointer);
    assert.equal(box.visible, true);
    pointer.wasCanceled = true;
    scene.finishSelectionDrag(pointer);
    assert.equal(box.visible, false);
    assert.equal(logs.length, 0);

    pointer.wasCanceled = false;
    pointer.leftButtonReleased = () => true;
    scene.startSelectionDrag(pointer);
    pointer.x = 40;
    scene.updateSelectionDrag(pointer);
    scene.finishSelectionDrag(pointer, true);
    assert.equal(box.visible, false);
    assert.equal(logs.length, 0);
});
