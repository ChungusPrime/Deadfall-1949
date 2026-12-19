const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const warnings = [];
const Phaser = { Scene: class {} };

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

class Element {
    constructor(text = '') { this.text = text; this.visible = true; this.handlers = {}; }
    setText(text) { this.text = text; return this; }
    setOrigin() { return this; }
    setColor() { return this; }
    setVisible(visible) { this.visible = visible; return this; }
    setInteractive() { return this; }
    on(event, handler) { this.handlers[event] = handler; return this; }
}

function fixture() {
    warnings.length = 0;
    const game = Object.create(GameScene.prototype);
    game.TargetingAbility = false;
    game.CurrentTargetingAbilityKey = '';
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
