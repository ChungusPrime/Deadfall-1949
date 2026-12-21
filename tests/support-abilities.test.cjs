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

class GeomLine {
    constructor(x1, y1, x2, y2) {
        Object.assign(this, { x1, y1, x2, y2 });
    }
    getPoint(position) {
        return {
            x: this.x1 + (this.x2 - this.x1) * position,
            y: this.y1 + (this.y2 - this.y1) * position
        };
    }
    get left() { return Math.min(this.x1, this.x2); }
    get right() { return Math.max(this.x1, this.x2); }
    get top() { return Math.min(this.y1, this.y2); }
    get bottom() { return Math.max(this.y1, this.y2); }
}

let circleRandomPointIndex = 0;
class GeomCircle {
    constructor(x, y, radius) {
        Object.assign(this, { x, y, radius });
    }
    getRandomPoint() {
        const index = circleRandomPointIndex++;
        const angle = index * 2.399963229728653;
        const distance = this.radius * Math.sqrt((index + 1) / (index + 2));
        return {
            x: this.x + Math.cos(angle) * distance,
            y: this.y + Math.sin(angle) * distance
        };
    }
}

class RTree {
    constructor() { this.entries = []; }
    clear() { this.entries = []; return this; }
    load(entries) { this.entries.push(...entries); return this; }
    insert(entry) { this.entries.push(entry); return this; }
    search() { return this.entries; }
}

const Phaser = {
    Scene: class {},
    GameObjects: { Line, Arc },
    Geom: { Line: GeomLine, Circle: GeomCircle },
    Structs: { RTree }
};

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
    circleRandomPointIndex = 0;
    const delayedCalls = [];
    const game = Object.create(GameScene.prototype);
    game.TargetingAbility = false;
    game.CurrentTargetingAbilityKey = '';
    game.TargetAreaRotation = 0;
    game.TargetAreaIndicator = null;
    game.CombatTree = new RTree();
    game.Units = { getChildren: () => [] };
    game.Buildings = {};
    game.time = {
        delayedCall: (delay, callback) => {
            const call = { delay, callback };
            delayedCalls.push(call);
            return call;
        }
    };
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
    return { game, ui, delayedCalls };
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

test('using radius and line abilities queries enemies in the committed target area', () => {
    const radiusFixture = fixture();
    const radiusCalls = [];
    radiusFixture.game.getEnemiesInRadius = (...args) => {
        radiusCalls.push(args);
        return [];
    };
    radiusFixture.game.getEnemiesIntersectingLine = () => {
        assert.fail('Radius targeting should not query a line');
    };

    radiusFixture.game.UseSupportAbility('rallying_cry', 100, 200);
    assert.equal(radiusCalls.length, 1);
    assert.deepEqual(radiusCalls[0].slice(0, 3), [100, 200, abilities.rallying_cry.Radius]);
    assert.equal(radiusCalls[0][3], radiusFixture.game.CombatTree);

    const lineFixture = fixture();
    const lineCalls = [];
    lineFixture.game.getEnemiesInRadius = () => {
        assert.fail('Line targeting should not query a radius');
    };
    lineFixture.game.getEnemiesIntersectingLine = (...args) => {
        lineCalls.push(args);
        return [];
    };

    const targetArea = lineFixture.game.UseSupportAbility('strafing_run', 100, 200);
    assert.equal(lineCalls.length, 1);
    assert.equal(lineCalls[0][0] instanceof GeomLine, true);
    assert.deepEqual(
        [lineCalls[0][0].x1, lineCalls[0][0].y1, lineCalls[0][0].x2, lineCalls[0][0].y2],
        [targetArea.Start.x, targetArea.Start.y, targetArea.End.x, targetArea.End.y]
    );
    assert.equal(lineCalls[0][1], lineFixture.game.CombatTree);
});

test('carpet bombing schedules its configured number of radius checks along the line', () => {
    const { game, delayedCalls } = fixture();
    const radiusCalls = [];
    game.getEnemiesInRadius = (...args) => {
        radiusCalls.push(args);
        return [];
    };
    game.getEnemiesIntersectingLine = () => {
        assert.fail('Staggered line targeting should query points rather than the whole line');
    };

    const targetArea = game.UseSupportAbility('carpet_bombing', 100, 200);

    assert.equal(radiusCalls.length, 0);
    assert.equal(delayedCalls.length, abilities.carpet_bombing.Iterations);
    for (let index = 0; index < delayedCalls.length; index++) {
        assert.equal(delayedCalls[index].delay, index * abilities.carpet_bombing.IterationDelay);
        delayedCalls[index].callback();
        const progress = index / (abilities.carpet_bombing.Iterations - 1);
        const expectedX = targetArea.Start.x + (targetArea.End.x - targetArea.Start.x) * progress;
        const expectedY = targetArea.Start.y + (targetArea.End.y - targetArea.Start.y) * progress;
        assert.ok(Math.abs(radiusCalls[index][0] - expectedX) < 0.000001);
        assert.ok(Math.abs(radiusCalls[index][1] - expectedY) < 0.000001);
        assert.equal(radiusCalls[index][2], abilities.carpet_bombing.Radius);
        assert.equal(radiusCalls[index][3], game.CombatTree);
    }
    assert.match(warnings.at(-1), /5 iterations scheduled/);
});

test('staggered radius abilities schedule their configured iteration counts and delays', () => {
    for (const key of ['perimeter_artillery', 'rocket_barrage']) {
        const { game, delayedCalls } = fixture();
        const radiusCalls = [];
        let treeRefreshes = 0;
        game.Units = {
            getChildren: () => {
                treeRefreshes++;
                return [];
            }
        };
        game.getEnemiesInRadius = (...args) => {
            radiusCalls.push(args);
            return [];
        };

        const targetArea = game.UseSupportAbility(key, 100, 200);

        assert.equal(radiusCalls.length, 0);
        assert.equal(delayedCalls.length, abilities[key].Iterations);
        for (let index = 0; index < delayedCalls.length; index++) {
            assert.equal(delayedCalls[index].delay, index * abilities[key].IterationDelay);
            delayedCalls[index].callback();
            const impactX = radiusCalls[index][0];
            const impactY = radiusCalls[index][1];
            const distanceFromCenter = Math.hypot(
                impactX - targetArea.Center.x,
                impactY - targetArea.Center.y
            );
            assert.ok(distanceFromCenter > 0);
            assert.ok(distanceFromCenter <= targetArea.Radius);
            assert.equal(radiusCalls[index][2], abilities[key].ImpactRadius);
            assert.equal(radiusCalls[index][3], game.CombatTree);
        }
        assert.equal(
            new Set(radiusCalls.map(call => `${call[0]},${call[1]}`)).size,
            abilities[key].Iterations
        );
        assert.equal(treeRefreshes, abilities[key].Iterations);
    }
});

test('radius targeting returns active standalone hostile units inside the circle', () => {
    const { game } = fixture();
    const insideEnemy = { x: 3, y: 4, active: true, Alive: true, Hostile: true, inBuilding: null };
    const outsideEnemy = { x: 6, y: 0, active: true, Alive: true, Hostile: true, inBuilding: null };
    const friendly = { x: 0, y: 0, active: true, Alive: true, Hostile: false, inBuilding: null };
    const garrisonedEnemy = { x: 0, y: 0, active: true, Alive: true, Hostile: true, inBuilding: 'Building_1' };
    const tree = {
        search: () => [
            { unit: insideEnemy },
            { unit: outsideEnemy },
            { unit: friendly },
            { unit: garrisonedEnemy }
        ]
    };

    const enemies = game.getEnemiesInRadius(0, 0, 5, tree);
    assert.equal(enemies.length, 1);
    assert.equal(enemies[0], insideEnemy);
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
