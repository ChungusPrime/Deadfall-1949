const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const warnings = [];
class Element {
    constructor(text = '') { this.text = text; this.visible = true; this.handlers = {}; this.rotation = 0; }
    setText(text) { this.text = text; return this; }
    setOrigin() { return this; }
    setColor() { return this; }
    setVisible(visible) { this.visible = visible; return this; }
    setInteractive() { return this; }
    setRotation(rotation) { this.rotation = rotation; return this; }
    setPosition(x, y) { this.x = x; this.y = y; return this; }
    on(event, handler) { this.handlers[event] = handler; return this; }
    destroy() { this.destroyed = true; }
}
class Line extends Element {
    constructor(x1, y1, x2, y2) {
        super();
        Object.assign(this, { x1, y1, x2, y2 });
    }
}
class Arc extends Element {}

const Phaser = { Scene: class {}, GameObjects: { Line, Arc } };

function load(file, dependencies = {}) {
    const source = readFileSync(path.resolve(__dirname, '..', 'src', file), 'utf8');
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText;
    const module = { exports: {} };
    vm.runInNewContext(code, {
        module, exports: module.exports, Phaser,
        require: name => dependencies[name] || {},
        console: { log() {}, warn: message => warnings.push(message) }
    });
    return module.exports;
}

const abilities = load('data\\Abilities.ts').default;
const utils = {
    DefaultUIStyle: {},
    formatDeltaTime: milliseconds => `${Math.floor(milliseconds / 1000)}s`
};
const { GameScene } = load('scenes\\Game.ts', {
    '../data/Abilities': { default: abilities },
    '../utils': utils
});
const { UIScene } = load('scenes\\UI.ts', { '../utils': utils });

function fixture() {
    warnings.length = 0;
    const game = Object.create(GameScene.prototype);
    game.TargetingAbility = false;
    game.CurrentTargetingAbilityKey = '';
    game.TargetAreaRotation = 0;
    game.TargetAreaIndicator = null;
    game.add = {
        circle: () => new Arc(),
        line: (_x, _y, x1, y1, x2, y2) => new Line(x1, y1, x2, y2)
    };
    game.resetSupportAbilities();
    const ui = Object.assign(Object.create(UIScene.prototype), {
        gameScene: game,
        add: {
            rectangle: () => new Element(),
            text: (_x, _y, text) => new Element(text)
        },
        sidebarSquadListBG: new Element(),
        squadListCamera: new Element(),
        squadListScrollbarThumb: new Element(),
        squadListScrollbarTrack: new Element(),
        objectiveTexts: [],
        SquadListLayer: new Element()
    });
    ui.createSupportAbilitiesSidebar(0, 0);
    return { game, ui };
}

test('support sidebar uses every definition and toggles its status and entries', () => {
    const { game, ui } = fixture();
    assert.deepEqual(Object.keys(game.SupportAbilities), Object.keys(abilities));
    for (const [key, definition] of Object.entries(abilities)) {
        const state = game.SupportAbilities[key];
        assert.equal(state.Name, definition.Name);
        assert.equal(state.MaxCooldown, definition.Cooldown);
        assert.equal(state.Label.text, `${definition.Name}: Ready`);
        assert.equal(state.Label.visible, false);
    }

    ui.showSupportAbilitiesSidebar();
    assert.equal(ui.supportAbilityBackground.visible, true);
    assert.equal(ui.supportAbilityLabel.visible, true);
    assert.ok(Object.values(game.SupportAbilities).every(state => state.Label.visible));
    ui.hideSidebarMenus();
    assert.equal(ui.supportAbilityBackground.visible, false);
    assert.equal(ui.supportAbilityLabel.visible, false);
    assert.ok(Object.values(game.SupportAbilities).every(state => !state.Label.visible));
});

test('selecting an ability enters targeting and uses its defined cooldown', () => {
    const { game } = fixture();
    const key = 'rocket_barrage';
    const state = game.SupportAbilities[key];
    state.Label.handlers.pointerdown();
    assert.equal(game.TargetingAbility, true);
    assert.equal(game.CurrentTargetingAbilityKey, key);

    game.UseSupportAbility(key);
    assert.equal(game.TargetingAbility, false);
    assert.equal(game.CurrentTargetingAbilityKey, '');
    assert.equal(state.Cooldown, abilities[key].Cooldown);
    assert.equal(state.Ready, false);
    assert.equal(state.Label.text, `${state.Name}: ${Math.floor(abilities[key].Cooldown / 1000)}s`);
    assert.match(warnings[0], /no gameplay effect yet/);
    state.Label.handlers.pointerdown();
    assert.equal(game.TargetingAbility, false);

    game.updateSupportCooldowns(1000);
    assert.equal(state.Label.text, `${state.Name}: ${Math.floor((abilities[key].Cooldown - 1000) / 1000)}s`);
    game.updateSupportCooldowns(abilities[key].Cooldown);
    assert.equal(state.Cooldown, 0);
    assert.equal(state.Ready, true);
    assert.equal(state.Label.text, `${state.Name}: Ready`);
});

test('line targeting rotates with the wheel and commits matching hit-area endpoints', () => {
    const { game } = fixture();
    const key = 'carpet_bombing';

    game.ActivateAbilityTargeting(key);
    assert.equal(game.TargetAreaIndicator instanceof Line, true);
    assert.deepEqual(
        [game.TargetAreaIndicator.x1, game.TargetAreaIndicator.y1, game.TargetAreaIndicator.x2, game.TargetAreaIndicator.y2],
        [-64, 0, 64, 0]
    );

    game.RotateTargetArea(100);
    assert.ok(Math.abs(game.TargetAreaRotation - Math.PI / 36) < 0.000001);
    assert.equal(game.TargetAreaIndicator.rotation, game.TargetAreaRotation);

    const targetArea = game.UseSupportAbility(key, 100, 200);
    assert.equal(targetArea.Targeting, 'Line');
    assert.ok(Math.abs(targetArea.Rotation - Math.PI / 36) < 0.000001);
    assert.ok(Math.abs(Math.hypot(targetArea.Start.x - 100, targetArea.Start.y - 200) - 64) < 0.000001);
    assert.ok(Math.abs(Math.hypot(targetArea.End.x - 100, targetArea.End.y - 200) - 64) < 0.000001);
    assert.equal(game.TargetAreaIndicator, null);
});

test('wheel input does not rotate circular targeting areas', () => {
    const { game } = fixture();
    game.ActivateAbilityTargeting('rocket_barrage');
    const indicator = game.TargetAreaIndicator;

    game.RotateTargetArea(100);

    assert.equal(indicator instanceof Arc, true);
    assert.equal(game.TargetAreaRotation, 0);
    assert.equal(indicator.rotation, 0);
});

test('scene restart resets cooldowns and removes stale ability labels', () => {
    const { game } = fixture();
    const state = game.SupportAbilities.perimeter_artillery;
    state.Cooldown = 5000;
    state.Ready = false;
    game.SupportAbilities.removed = state;
    game.resetSupportAbilities();
    assert.equal(game.SupportAbilities.removed, undefined);
    assert.equal(game.SupportAbilities.perimeter_artillery.Cooldown, 0);
    assert.equal(game.SupportAbilities.perimeter_artillery.Ready, true);
    assert.equal(game.SupportAbilities.perimeter_artillery.Label, null);
});
