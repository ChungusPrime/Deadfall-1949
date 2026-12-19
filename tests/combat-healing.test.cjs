const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');
const RTree = require(path.join(path.dirname(require.resolve('phaser')), '..', 'src', 'structs', 'RTree'));

class Sprite {
    setVisible(visible) { this.visible = visible; return this; }
    setActive(active) { this.active = active; return this; }
    setPosition(x, y) { this.x = x; this.y = y; return this; }
    setFrame(frame) { this.frame = frame; return this; }
    setFlipX(flipX) { this.flipX = flipX; return this; }
    play() { this.anims.isPlaying = true; return this; }
    getCenter() { return { x: this.x, y: this.y }; }
    getTopCenter() { return this.getCenter(); }
    setData() {}
    disableInteractive() { this.input.enabled = false; }
    destroy() { this.active = false; }
}

const Phaser = {
    Scene: class {},
    GameObjects: { Sprite, Group: class { destroy() {} } },
    Physics: { Arcade: { Sprite } },
    Structs: { RTree },
    Math: {
        Between: (min) => min,
        Clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
        Angle: { Between: (x1, y1, x2, y2) => Math.atan2(y2 - y1, x2 - x1) },
        Distance: { Between: (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1) }
    }
};
const cache = new Map();
function load(relativePath) {
    const filename = path.resolve(__dirname, '..', 'src', relativePath);
    if (cache.has(filename)) return cache.get(filename).exports;
    const module = { exports: {} };
    cache.set(filename, module);
    const code = ts.transpileModule(readFileSync(filename, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText;
    const localRequire = (name) => {
        if (name.endsWith('/Weapons')) {
            return { Weapons: { rifle: { ShotsPerAttack: 2, ShotDelay: 100, Cooldown: 500, Damage: 10, SoundKeys: ['rifle'], ProjectileSpriteKey: 'melee' } } };
        }
        if (name.endsWith('/Units')) return { Units: { rifleman: { SpriteFrame: 0 } } };
        if (name.endsWith('/utils')) {
            return { PlayRandomDeathSound() {}, getSFXVolume: () => 0.1, VeterancySpriteMap: {} };
        }
        if (['./Unit', './Squad', './Building', '../objects/Unit', '../objects/Squad', '../objects/Building'].includes(name)) {
            return load(path.relative(path.resolve(__dirname, '..', 'src'), path.resolve(path.dirname(filename), `${name}.ts`)));
        }
        return {};
    };
    vm.runInNewContext(code, {
        module, exports: module.exports, require: localRequire, Phaser,
        console: { ...console, log() {} }
    }, { filename });
    return module.exports;
}

const { Unit } = load('objects\\Unit.ts');
const { Squad } = load('objects\\Squad.ts');
const Building = load('objects\\Building.ts').default;
const { GameScene } = load('scenes\\Game.ts');
const { UIScene } = load('scenes\\UI.ts');

function updateSquad(squad, time, delta) {
    squad.update(time, delta);
    const tree = new RTree();
    for (const member of squad.scene.Units.getChildren()) {
        if (member.Alive) {
            tree.insert({ left: member.x, top: member.y, right: member.x, bottom: member.y, unit: member });
        }
    }
    const healingSquads = GameScene.prototype.findHealingSquads.call(squad.scene, tree, squad.scene.Units.getChildren());
    squad.updateHealing(delta, healingSquads.has(squad));
}

function fixture(hostile = false) {
    const registered = new Set();
    const scene = {
        Buildings: {}, Squads: [], selectedSquad: null,
        Units: { remove: unit => registered.delete(unit), getChildren: () => [...registered] },
        SpawnCorpse() {}, EmitBloodSplatter() {}, SpawnFloatingSprite() {},
        UI: { removeSquadBanner() {}, hideCurrentlySelected() {} }
    };
    const squad = Object.assign(Object.create(Squad.prototype), {
        scene, members: [], marker: Object.assign(new Sprite(), { x: 0, y: 0 }),
        Hostile: hostile, healing: false, healCooldownDelta: 0, damageCooldownDelta: 0, repathCooldown: 0,
        CurrentOrder: { type: 'Idle', path: null }, MoveSpeed: 8, ScoutingSkill: 5, inBuilding: null,
        pathRequestID: 0, pathRequestPending: false
    });
    scene.Squads.push(squad);
    function addUnit(x = 0, y = 0) {
        const unit = Object.assign(Object.create(Unit.prototype), {
            x, y, scene, squad, health: 10, maxHealth: 10, Alive: true, active: true,
            visible: true, Hostile: hostile, Type: 'rifleman', inBuilding: null,
            input: { enabled: true }, WeaponFlashLight: new Sprite(),
            currentPath: [], currentPathStep: 0, movementId: 0, activeTween: null,
            pursuitRequestId: 0, pursuitRequestPending: false, movementDestination: null, movementOffset: null,
            Target: null, VisionRange: 96, MoveSpeed: 10, repathCooldown: 0,
            isMoving: false, weapon: [], anims: { stop() {}, isPlaying: false },
            onDied: () => squad.onMemberDied()
        });
        squad.members.push(unit);
        squad.leadUnit ??= unit;
        registered.add(unit);
        return unit;
    }
    function addTent(x = 0, y = 0) {
        const tent = Object.assign(Object.create(Building.prototype), {
            active: true, Health: 500, HealingRadius: 96, x, y, width: 1, height: 1, Squads: []
        });
        scene.Buildings[`tent${Object.keys(scene.Buildings).length}`] = tent;
        return tent;
    }
    return { scene, squad, registered, addUnit, addTent };
}

test('friendly casualties stay registered, invisible, untargetable, and revive from zero health', () => {
    const { squad, registered, addUnit } = fixture();
    const unit = addUnit();
    addUnit();
    assert.equal(unit.takeDamage(100), true);
    assert.equal(unit.health, 0);
    assert.equal(unit.Alive, false);
    assert.equal(unit.visible, false);
    assert.equal(unit.input.enabled, false);
    assert.equal(registered.has(unit), true);
    assert.equal(squad.scene.Squads.includes(squad), true);
    assert.equal(unit.takeDamage(1), false);
    unit.addHealth(1);
    assert.equal(unit.health, 1);
    assert.equal(unit.Alive, true);
    assert.equal(unit.visible, true);
    assert.equal(unit.input.enabled, true);
    unit.addHealth(100);
    assert.equal(unit.health, unit.maxHealth);
});

test('a squadless enemy death removes its sprite and weapon light', () => {
    const { registered, addUnit } = fixture(true);
    const enemy = addUnit();
    enemy.squad = null;
    enemy.onDied = null;
    enemy.isMoving = true;
    enemy.activeTween = { stop() {} };
    const light = enemy.WeaponFlashLight;

    assert.equal(enemy.takeDamage(10), true);
    assert.equal(enemy.isMoving, false);
    assert.equal(registered.has(enemy), false);
    assert.equal(enemy.active, false);
    assert.equal(light.active, false);
});

test('a squadless enemy can attack without squad experience', () => {
    const { scene, addUnit } = fixture(true);
    const attacker = addUnit();
    const target = addUnit();
    attacker.squad = null;
    attacker.Weapon_Skill = 0;
    attacker.BaseAccuracyModifier = 1;
    target.Hostile = false;
    target.takeDamage = () => true;
    const calls = [];
    scene.time = { delayedCall: (_delay, callback) => calls.push(callback) };
    scene.cache = { audio: { exists: () => true } };
    let playedVolume;
    scene.sound = { play: (_key, config) => { playedVolume = config.volume; } };
    scene.SpawnBullet = () => {};
    scene.ResearchPoints = 0;
    attacker.attack(target, { name: 'rifle', cooldown: 0, range: 20 });
    calls[0]();
    assert.equal(scene.ResearchPoints, 5);
    assert.equal(playedVolume, 0.1);
});

test('holding position cancels active and pending squad movement', () => {
    const { squad, addUnit } = fixture(true);
    const first = addUnit();
    const second = addUnit();
    let stopped = 0;
    for (const member of [first, second]) {
        member.isMoving = true;
        member.activeTween = { stop: () => { stopped++; } };
    }
    squad.isMoving = true;
    squad.pathRequestPending = true;
    squad.pathRequestID = 4;
    squad.CurrentOrder = { type: 'Move', destination: { x: 100, y: 100 }, path: [] };

    squad.HoldPosition();

    assert.equal(stopped, 2);
    assert.equal(squad.pathRequestID, 5);
    assert.equal(squad.pathRequestPending, false);
    assert.equal(squad.isMoving, false);
    assert.equal(squad.CurrentOrder.type, 'Idle');
    assert.equal(first.isMoving, false);
    assert.equal(second.isMoving, false);
});

test('friendly followers form a star and the squad finishes when only the leader arrives', () => {
    const { scene, squad, addUnit } = fixture();
    const leader = addUnit(8, 8);
    const followers = Array.from({ length: 5 }, () => addUnit(8, 8));
    const tweens = [];
    scene.map = {
        worldToTileXY: (x, y) => ({ x: Math.floor(x / 16), y: Math.floor(y / 16) }),
        getTileAt: (x, y) => ({
            getLeft: () => x * 16, getRight: () => x * 16 + 16,
            getTop: () => y * 16, getBottom: () => y * 16 + 16
        })
    };
    scene.tweens = { add: config => { tweens.push(config); return { stop() {} }; } };

    squad.startMovement(
        { type: 'Move', destination: { x: 47, y: 15 } },
        [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }]
    );

    const leaderTween = tweens.find(tween => tween.targets === leader);
    const followerTweens = followers.map(follower => tweens.find(tween => tween.targets === follower));
    assert.deepEqual([leaderTween.x, leaderTween.y], [24, 8]);
    assert.equal(new Set(followerTweens.map(tween => `${tween.x},${tween.y}`)).size, 5);
    for (const tween of followerTweens) {
        assert.ok(Math.abs(Math.hypot(tween.x - 24, tween.y - 8) - 8) < 0.000001);
    }

    leaderTween.onComplete();
    const finalLeaderTween = tweens.filter(tween => tween.targets === leader)[1];
    assert.deepEqual([finalLeaderTween.x, finalLeaderTween.y], [40, 8]);
    finalLeaderTween.onComplete();
    squad.update(0, 16);

    assert.equal(squad.isMoving, false);
    assert.equal(squad.CurrentOrder.type, 'Idle');
    assert.ok(followers.every(follower => follower.isMoving));
});

test('building orders complete when the leader arrives while followers are still moving', () => {
    const { scene, squad, addUnit } = fixture();
    const leader = addUnit(8, 8);
    const follower = addUnit(8, 8);
    const tweens = [];
    const building = Object.assign(new Sprite(), {
        ID: 'bunker', Squads: [], MaxCapacity: 1, AllowSupportAbilities: false
    });
    scene.Buildings.bunker = building;
    scene.map = {
        worldToTileXY: (x, y) => ({ x: Math.floor(x / 16), y: Math.floor(y / 16) }),
        getTileAt: (x, y) => ({
            getLeft: () => x * 16, getRight: () => x * 16 + 16,
            getTop: () => y * 16, getBottom: () => y * 16 + 16
        })
    };
    scene.tweens = { add: config => { tweens.push(config); return { stop() {} }; } };
    squad.setVisible = () => squad;

    squad.startMovement(
        { type: 'OccupyBuilding', buildingID: 'bunker', destination: { x: 24, y: 8 } },
        [{ x: 0, y: 0 }, { x: 1, y: 0 }]
    );

    const leaderTween = tweens.find(tween => tween.targets === leader);
    assert.equal(follower.isMoving, true);
    leaderTween.onComplete();
    squad.update(0, 16);

    assert.equal(squad.CurrentOrder.type, 'Idle');
    assert.equal(squad.inBuilding, 'bunker');
    assert.equal(building.Squads.includes(squad), true);
    assert.equal(follower.isMoving, false);
    assert.equal(follower.inBuilding, 'bunker');
});

test('independent enemies stop at their own range and resume independently', () => {
    const enemyFixture = fixture(true);
    const longRange = enemyFixture.addUnit(0, 0);
    const shortRange = enemyFixture.addUnit(16, 0);
    longRange.weapon = [{ name: 'rifle', cooldown: 500, range: 64 }];
    shortRange.weapon = [{ name: 'rifle', cooldown: 0, range: 8 }];
    longRange.squad = shortRange.squad = null;

    const friendlyFixture = fixture();
    const friendly = friendlyFixture.addUnit(48, 0);
    longRange.Target = shortRange.Target = friendly;

    Object.setPrototypeOf(enemyFixture.scene, GameScene.prototype);
    const requests = [];
    enemyFixture.scene.map = {
        worldToTileXY: (x, y) => ({ x: Math.floor(x / 16), y: Math.floor(y / 16) }),
        getTileAtWorldXY: (x, y) => ({ x: Math.floor(x / 16), y: Math.floor(y / 16) }),
        getTileAt: (x, y, nonNull, layer) => layer ? null : ({
            getLeft: () => x * 16, getRight: () => x * 16 + 16,
            getTop: () => y * 16, getBottom: () => y * 16 + 16
        })
    };
    enemyFixture.scene.easystar = {
        findPath: (x, y, endX, endY, callback) => requests.push({ x, y, endX, endY, callback }),
        calculate() {}
    };
    enemyFixture.scene.tweens = { add: () => ({ stop() {} }) };
    for (const member of [longRange, shortRange]) {
        member.anims.isPlaying = true;
        member.setFlipX = () => {};
        member.isMoving = true;
        member.activeTween = { stop() {} };
    }

    let tree = new RTree();
    tree.insert({ left: friendly.x, top: friendly.y, right: friendly.x, bottom: friendly.y, unit: friendly });
    longRange.updatePursuit(tree, [friendly]);
    shortRange.updatePursuit(tree, [friendly]);
    assert.equal(longRange.isMoving, false);
    assert.equal(shortRange.isMoving, true);
    assert.equal(requests.length, 1);
    assert.deepEqual([requests[0].x, requests[0].y, requests[0].endX, requests[0].endY], [1, 0, 3, 0]);
    requests[0].callback([{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }]);
    assert.equal(shortRange.isMoving, true);

    shortRange.setPosition(40, 0);
    shortRange.updatePursuit(tree, [friendly]);
    assert.equal(shortRange.isMoving, false);

    friendly.setPosition(120, 0);
    longRange.repathCooldown = shortRange.repathCooldown = 0;
    tree = new RTree();
    tree.insert({ left: friendly.x, top: friendly.y, right: friendly.x, bottom: friendly.y, unit: friendly });
    longRange.updatePursuit(tree, [friendly]);
    shortRange.updatePursuit(tree, [friendly]);
    assert.equal(requests.length, 3);
    assert.deepEqual([requests[1].x, requests[2].x], [0, 2]);
});

test('entering range cancels a pending pursuit path, including a same-tile path', () => {
    const enemyFixture = fixture(true);
    const enemy = enemyFixture.addUnit(0, 0);
    enemy.squad = null;
    enemy.weapon = [{ name: 'rifle', cooldown: 0, range: 8 }];
    const friendlyFixture = fixture();
    const friendly = friendlyFixture.addUnit(12, 0);
    enemy.Target = friendly;
    Object.setPrototypeOf(enemyFixture.scene, GameScene.prototype);
    const requests = [];
    const tweens = [];
    enemyFixture.scene.map = {
        worldToTileXY: () => ({ x: 0, y: 0 }),
        getTileAtWorldXY: () => ({ x: 0, y: 0 }),
        getTileAt: (x, y, nonNull, layer) => layer ? null : ({
            getLeft: () => 0, getRight: () => 16, getTop: () => 0, getBottom: () => 16
        })
    };
    enemyFixture.scene.easystar = {
        findPath: (x, y, endX, endY, callback) => requests.push(callback),
        calculate() {}
    };
    enemyFixture.scene.tweens = { add: config => { tweens.push(config); return { stop() {} }; } };
    enemy.anims.isPlaying = true;
    enemy.setFlipX = () => {};
    let tree = new RTree();
    tree.insert({ left: friendly.x, top: friendly.y, right: friendly.x, bottom: friendly.y, unit: friendly });
    enemy.updatePursuit(tree, [friendly]);
    assert.equal(requests.length, 1);

    friendly.setPosition(8, 0);
    tree = new RTree();
    tree.insert({ left: friendly.x, top: friendly.y, right: friendly.x, bottom: friendly.y, unit: friendly });
    enemy.updatePursuit(tree, [friendly]);
    requests[0]([]);
    assert.equal(tweens.length, 0);

    friendly.setPosition(12, 0);
    enemy.repathCooldown = 0;
    tree = new RTree();
    tree.insert({ left: friendly.x, top: friendly.y, right: friendly.x, bottom: friendly.y, unit: friendly });
    enemy.updatePursuit(tree, [friendly]);
    requests[1]([]);
    assert.equal(enemy.isMoving, true);
    assert.deepEqual([tweens[0].x, tweens[0].y], [12, 0]);
});

test('squadless enemies choose and replace targets independently', () => {
    const { scene, addUnit } = fixture(true);
    const first = addUnit(0, 0);
    const second = addUnit(100, 0);
    first.squad = second.squad = null;
    first.weapon = second.weapon = [{ name: 'rifle', cooldown: 0, range: 1 }];
    first.pursue = second.pursue = () => {};
    const friendlyFixture = fixture();
    const nearFirst = friendlyFixture.addUnit(20, 0);
    const nearSecond = friendlyFixture.addUnit(90, 0);
    Object.setPrototypeOf(scene, GameScene.prototype);
    scene.map = { getTileAtWorldXY: () => ({ x: 0, y: 0 }), getTileAt: () => null };
    scene.easystar = { calculate() {} };
    const tree = new RTree();
    for (const unit of [nearFirst, nearSecond]) {
        tree.insert({ left: unit.x, top: unit.y, right: unit.x, bottom: unit.y, unit });
    }

    first.updatePursuit(tree, [nearFirst, nearSecond]);
    second.updatePursuit(tree, [nearFirst, nearSecond]);
    assert.equal(first.Target, nearFirst);
    assert.equal(second.Target, nearSecond);
    nearFirst.Alive = false;
    first.updatePursuit(tree, [nearSecond]);
    assert.equal(first.Target, nearSecond);
    assert.equal(second.Target, nearSecond);
});

test('timeline enemy waves preserve unit counts and use a shared spawn marker', () => {
    const scene = Object.assign(Object.create(GameScene.prototype), {
        EnemySpawnPoints: [{ x: 12, y: 34 }],
        mapKey: 'test-map'
    });
    const spawned = [];
    scene.CreateEnemyUnit = (x, y, type) => spawned.push({ x, y, type });
    for (const [file, fiends, zombies, waves] of [
        ['Map_01.ts', 2, 8, 4], ['Map_02.ts', 4, 12, 9]
    ]) {
        const source = readFileSync(path.resolve(__dirname, '..', 'src', 'data', 'Maps', file), 'utf8');
        const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
        const module = { exports: {} };
        vm.runInNewContext(code, {
            module, exports: module.exports,
            require: () => ({ MS_PER_IN_GAME_DAY: 1, dedent: strings => strings.join('') })
        });
        const timeline = module.exports.default.Timeline;
        assert.equal(timeline.length, waves);
        for (const event of timeline) {
            spawned.length = 0;
            scene.spawnEnemyUnits(event.SpawnEnemyUnits);
            assert.equal(spawned.filter(unit => unit.type === 'blight_fiend').length, fiends);
            assert.equal(spawned.filter(unit => unit.type === 'zombie').length, zombies);
            assert.ok(spawned.every(unit => unit.x === 12 && unit.y === 34));
        }
    }
    scene.EnemySpawnPoints = [];
    assert.throws(() => scene.spawnEnemyUnits([{ UnitType: 'zombie', Quantity: 1 }]), /no EnemySpawn markers/);
});

test('enemy spawning registers hidden standalone hostile units', () => {
    class EnemyUnit {
        constructor(scene, x, y, type) { Object.assign(this, { scene, x, y, type, squad: null }); }
        setVisible(visible) { this.visible = visible; return this; }
    }
    const source = readFileSync(path.resolve(__dirname, '..', 'src', 'scenes', 'Game.ts'), 'utf8');
    const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
    const module = { exports: {} };
    vm.runInNewContext(code, {
        module, exports: module.exports,
        require: name => {
            if (name === '../objects/Unit') return { Unit: EnemyUnit };
            if (name === '../data/Enemy_Units') return { default: { zombie: {} } };
            return {};
        },
        Phaser
    });
    const created = [];
    const scene = Object.assign(Object.create(module.exports.GameScene.prototype), {
        map: { getTileAtWorldXY: () => ({ getLeft: () => 10, getRight: () => 20, getTop: () => 30, getBottom: () => 40 }) },
        Units: { add: unit => created.push(unit) }
    });
    const unit = scene.CreateEnemyUnit(12, 34, 'zombie');
    assert.deepEqual([unit.x, unit.y, unit.type, unit.Hostile, unit.visible, unit.squad], [10, 30, 'zombie', true, false, null]);
    assert.equal(created[0], unit);
    assert.throws(() => scene.CreateEnemyUnit(12, 34, 'unknown'), /Unknown enemy unit type/);
});

test('incapacitated members stop their tweens, follow the new leader, and do not delay orders', () => {
    const { scene, squad, addUnit } = fixture();
    const unit = addUnit(0, 0);
    const leader = addUnit(5, 6);
    const tweens = [];
    scene.map = {
        worldToTileXY: () => ({ x: 0, y: 0 }),
        getTileAt: () => ({ getLeft: () => 10, getRight: () => 20, getTop: () => 10, getBottom: () => 20 })
    };
    let stopped = 0;
    scene.tweens = { add: config => { tweens.push(config); return { stop() { stopped++; } }; } };
    squad.startMovement({ type: 'Move' }, [{ x: 0, y: 0 }, { x: 1, y: 1 }]);
    assert.equal(tweens.length, 2);
    unit.takeDamage(10);
    assert.equal(stopped, 1);
    assert.equal(unit.isMoving, false);
    assert.equal(unit.activeTween, null);
    assert.equal(squad.leadUnit, leader);
    assert.deepEqual([unit.x, unit.y], [5, 6]);
    leader.setPosition(20, 30);
    updateSquad(squad, 0, 100);
    assert.deepEqual([unit.x, unit.y], [20, 30]);
    assert.equal(squad.CurrentOrder.type, 'Move');
    tweens[1].onComplete();
    unit.isMoving = true;
    updateSquad(squad, 100, 100);
    assert.equal(squad.CurrentOrder.type, 'Idle');
    assert.equal(unit.isMoving, false);
    squad.startMovement({ type: 'Move' }, [{ x: 0, y: 0 }, { x: 1, y: 1 }]);
    assert.equal(tweens.length, 3);
    assert.equal(unit.isMoving, false);
});

test('revival during movement starts at the leader position and current path step, not the start', () => {
    const { scene, squad, addUnit, addTent } = fixture();
    const leader = addUnit();
    const casualty = addUnit();
    const tweens = [];
    scene.map = {
        worldToTileXY: () => ({ x: 0, y: 0 }),
        getTileAt: (x, y) => ({
            getLeft: () => x * 10, getRight: () => x * 10 + 5,
            getTop: () => y * 10, getBottom: () => y * 10 + 5,
            getCenterX: () => x * 10 + 2.5, getCenterY: () => y * 10 + 2.5
        })
    };
    scene.tweens = { add: config => { tweens.push(config); return { stop() {} }; } };
    casualty.takeDamage(10);
    const path = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }];
    squad.startMovement({ type: 'Move' }, path);
    tweens[0].onComplete();
    leader.setPosition(15, 0);
    addTent();
    updateSquad(squad, 0, 7000);
    assert.equal(casualty.Alive, true);
    assert.equal(casualty.visible, true);
    assert.deepEqual([casualty.x, casualty.y], [15, 0]);
    assert.equal(casualty.currentPathStep, 2);
    assert.equal(tweens[2].x, 22.5);
    assert.equal(casualty.isMoving, true);
    tweens[1].onComplete();
    tweens[2].onComplete();
    assert.equal(casualty.currentPathStep, 3);
    tweens[3].onComplete();
    tweens[4].onComplete();
    updateSquad(squad, 2000, 16);
    assert.equal(squad.CurrentOrder.type, 'Idle');
});

test('revival after the leader finishes movement remains at the leader without restarting the path', () => {
    const { scene, squad, addUnit } = fixture();
    const leader = addUnit(30, 0);
    const movingMember = addUnit();
    const casualty = addUnit();
    casualty.takeDamage(10);
    squad.CurrentOrder = { type: 'Move', path: [{ x: 0, y: 0 }, { x: 3, y: 0 }] };
    movingMember.isMoving = true;
    leader.isMoving = false;
    casualty.addHealth(1);
    assert.deepEqual([casualty.x, casualty.y], [30, 0]);
    assert.equal(casualty.isMoving, false);
    assert.equal(casualty.activeTween, null);
});

test('ordinary healing does not reposition living members or restart movement', () => {
    const { squad, addUnit, addTent } = fixture();
    addUnit(0, 0);
    const member = addUnit(20, 30);
    member.health = 5;
    member.isMoving = true;
    addTent();
    updateSquad(squad, 0, 2000);
    assert.deepEqual([member.x, member.y], [20, 30]);
    assert.equal(member.health, 6);
    assert.equal(member.isMoving, true);
});

test('a stopped tween callback cannot advance a revived member on a new path', () => {
    const { scene, squad, addUnit } = fixture();
    const leader = addUnit();
    const casualty = addUnit();
    const tweens = [];
    scene.map = {
        worldToTileXY: () => ({ x: 0, y: 0 }),
        getTileAt: (x, y) => ({
            getLeft: () => x * 10, getRight: () => x * 10,
            getTop: () => y * 10, getBottom: () => y * 10,
            getCenterX: () => x * 10, getCenterY: () => y * 10
        })
    };
    scene.tweens = { add: config => { tweens.push(config); return { stop() {} }; } };
    squad.startMovement({ type: 'Move' }, [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }]);
    casualty.takeDamage(10);
    casualty.addHealth(1);
    assert.equal(casualty.currentPathStep, leader.currentPathStep);
    tweens[1].onComplete();
    assert.equal(casualty.currentPathStep, leader.currentPathStep);
    assert.equal(tweens.length, 3);
});

test('movement uses tile centers until the final tile, where it chooses a random position', () => {
    const { scene, addUnit } = fixture();
    const unit = addUnit();
    const tweens = [];
    scene.map = {
        getTileAt: (x, y) => ({
            getLeft: () => x * 16, getRight: () => x * 16 + 16,
            getTop: () => y * 16, getBottom: () => y * 16 + 16,
            getCenterX: () => x * 16 + 8, getCenterY: () => y * 16 + 8
        })
    };
    scene.tweens = { add: config => { tweens.push(config); return { stop() {} }; } };
    unit.moveAlongPath([{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }], 8, 0);
    assert.deepEqual([tweens[0].x, tweens[0].y], [24, 24]);
    tweens[0].onComplete();
    assert.deepEqual([tweens[1].x, tweens[1].y], [40, 40]);
    tweens[1].onComplete();
    assert.deepEqual([tweens[2].x, tweens[2].y], [48, 48]);
    tweens[2].onComplete();
    assert.equal(unit.isMoving, false);

    unit.moveAlongPath([{ x: 4, y: 4 }], 8, 0);
    assert.deepEqual([tweens[3].x, tweens[3].y], [64, 64]);
});

test('idle healing waits two seconds, preserves delta overflow, and revives every member', () => {
    const { squad, addUnit, addTent } = fixture();
    const first = addUnit();
    const second = addUnit();
    addUnit();
    first.takeDamage(10);
    second.takeDamage(10);
    addTent();
    addTent();
    updateSquad(squad, 0, 6999);
    assert.equal(first.health, 0);
    assert.equal(squad.healing, true);
    updateSquad(squad, 1999, 1);
    assert.equal(first.health, 1);
    assert.equal(second.health, 1);
    updateSquad(squad, 2000, 4500);
    assert.equal(first.health, 3);
    assert.equal(second.health, 3);
    assert.equal(squad.healCooldownDelta, 500);
});

test('damage delays healing for five seconds and revival for a further two seconds', () => {
    const { squad, addUnit, addTent } = fixture();
    const casualty = addUnit();
    const survivor = addUnit();
    addTent();
    casualty.takeDamage(10);
    updateSquad(squad, 0, 4999);
    assert.equal(squad.damageCooldownDelta, 1);
    assert.equal(squad.healing, false);
    assert.equal(casualty.Alive, false);
    updateSquad(squad, 4999, 1);
    assert.equal(squad.damageCooldownDelta, 0);
    assert.equal(squad.healing, true);
    assert.equal(squad.healCooldownDelta, 0);
    updateSquad(squad, 5000, 1999);
    assert.equal(casualty.Alive, false);
    assert.equal(survivor.health, 10);
    updateSquad(squad, 6999, 1);
    assert.equal(casualty.Alive, true);
    assert.equal(casualty.health, 1);
});

test('damage to any member restarts the delay and discards partial healing progress', () => {
    const { squad, addUnit, addTent } = fixture();
    const first = addUnit();
    const second = addUnit();
    addTent();
    first.takeDamage(1);
    updateSquad(squad, 0, 6500);
    assert.equal(squad.healCooldownDelta, 1500);
    assert.equal(squad.healing, true);
    second.takeDamage(1);
    assert.equal(squad.damageCooldownDelta, 5000);
    assert.equal(squad.healing, false);
    assert.equal(squad.healCooldownDelta, 0);
    updateSquad(squad, 6500, 4000);
    first.takeDamage(1);
    assert.equal(squad.damageCooldownDelta, 5000);
    updateSquad(squad, 10500, 6999);
    assert.equal(first.health, 8);
    assert.equal(second.health, 9);
    updateSquad(squad, 17499, 1);
    assert.equal(first.health, 9);
    assert.equal(second.health, 10);
});

test('cooldown expires outside the tent and carries only post-cooldown delta into healing', () => {
    const { squad, addUnit, addTent } = fixture();
    const unit = addUnit(200, 0);
    unit.takeDamage(2);
    updateSquad(squad, 0, 3000);
    assert.equal(squad.damageCooldownDelta, 2000);
    addTent();
    unit.setPosition(0, 0);
    updateSquad(squad, 3000, 3500);
    assert.equal(squad.damageCooldownDelta, 0);
    assert.equal(squad.healCooldownDelta, 1500);
    assert.equal(unit.health, 8);
    updateSquad(squad, 6500, 500);
    assert.equal(unit.health, 9);
});

test('any member triggers healing at the radius boundary, including while moving', () => {
    const { squad, addUnit, addTent } = fixture();
    const lead = addUnit(200, 0);
    const member = addUnit(96, 0);
    addTent();
    lead.health = member.health = 1;
    lead.isMoving = true;
    squad.CurrentOrder = { type: 'Move', path: [] };
    updateSquad(squad, 0, 2000);
    assert.equal(squad.healing, true);
    assert.equal(lead.health, 2);
    member.x = 96.01;
    updateSquad(squad, 2000, 2000);
    assert.equal(squad.healing, false);
    assert.equal(lead.health, 2);
    assert.equal(squad.healCooldownDelta, 0);
    lead.x = 96;
    member.x = 200;
    updateSquad(squad, 4000, 2000);
    assert.equal(squad.healing, true);
    assert.equal(member.health, 3);
});

test('RTree healing checks the circle rather than the bounding square or marker', () => {
    const { squad, addUnit, addTent } = fixture();
    const unit = addUnit(90, 90);
    unit.getCenter = () => ({ x: 0, y: 0 });
    unit.health = 5;
    addTent();
    updateSquad(squad, 0, 2000);
    assert.equal(squad.marker.x, 0);
    assert.equal(squad.healing, false);
    assert.equal(unit.health, 5);
    unit.setPosition(96, 0);
    updateSquad(squad, 2000, 2000);
    assert.equal(squad.healing, true);
    assert.equal(unit.health, 6);
});

test('RTree healing finds multiple squads across tents without stacking overlapping tents', () => {
    const first = fixture();
    const second = fixture();
    const firstUnit = first.addUnit(0, 0);
    const secondUnit = second.addUnit(300, 0);
    firstUnit.health = secondUnit.health = 5;
    first.addTent();
    first.addTent(10, 0);
    first.addTent(300, 0);
    first.registered.add(secondUnit);
    updateSquad(first.squad, 0, 2000);
    second.squad.scene = first.scene;
    updateSquad(second.squad, 0, 2000);
    assert.equal(firstUnit.health, 6);
    assert.equal(secondUnit.health, 6);
    first.scene.Buildings.tent2.active = false;
    updateSquad(second.squad, 2000, 2000);
    assert.equal(second.squad.healing, false);
    assert.equal(secondUnit.health, 6);
});

test('destroyed tents do not heal', () => {
    const friendly = fixture();
    const unit = friendly.addUnit();
    unit.health = 1;
    const tent = friendly.addTent();
    tent.active = false;
    updateSquad(friendly.squad, 0, 2000);
    assert.equal(unit.health, 1);
});

test('destroyed buildings remove their explosion light after the tween completes', () => {
    const { scene, addTent } = fixture();
    const building = addTent();
    building.ID = 'tent0';
    building.scene = scene;
    const light = {};
    let removedLight;
    let complete;
    const explosion = { x: 0, y: 0, play() { return this; }, on() { return this; } };
    scene.Objectives = {};
    scene.lights = { addLight: () => light, removeLight: value => { removedLight = value; } };
    scene.sound = { play() {} };
    scene.add = {
        sprite: () => explosion,
        tween: () => ({ on: (event, callback) => { complete = callback; } })
    };
    building.destroy = function () { this.active = false; this.scene = undefined; };

    building.remove();
    assert.equal(building.scene, undefined);
    assert.equal(scene.Buildings.tent0, undefined);
    complete();
    assert.equal(removedLight, light);
});

test('medics heal and revive their own squad after the damage cooldown without stacking with tents', () => {
    const { squad, addUnit, addTent } = fixture();
    const medic = addUnit();
    medic.HealingRadius = 16;
    const casualty = addUnit(10, 0);
    casualty.takeDamage(10);
    updateSquad(squad, 0, 4999);
    assert.equal(squad.healing, false);
    assert.equal(casualty.Alive, false);
    updateSquad(squad, 4999, 2001);
    assert.equal(casualty.health, 1);
    assert.equal(casualty.Alive, true);
    addTent();
    addUnit().HealingRadius = 16;
    updateSquad(squad, 7000, 2000);
    assert.equal(casualty.health, 2);
});

test('medic RTree radius heals another squad at 16 pixels but not outside the circle', () => {
    const target = fixture();
    const recipient = target.addUnit(16, 0);
    const provider = fixture();
    const medic = provider.addUnit();
    medic.HealingRadius = 16;
    target.registered.add(medic);
    recipient.health = 5;
    updateSquad(target.squad, 0, 2000);
    assert.equal(recipient.health, 6);
    recipient.setPosition(16.01, 0);
    updateSquad(target.squad, 2000, 2000);
    assert.equal(target.squad.healing, false);
    assert.equal(recipient.health, 6);
    recipient.setPosition(15, 15);
    updateSquad(target.squad, 4000, 2000);
    assert.equal(target.squad.healing, false);
    medic.setPosition(15, 15);
    updateSquad(target.squad, 6000, 2000);
    assert.equal(target.squad.healing, true);
    assert.equal(recipient.health, 7);
});

test('dead, inactive, hostile, and non-healing units cannot provide medic healing', () => {
    const target = fixture();
    const recipient = target.addUnit();
    recipient.health = 5;
    const provider = fixture();
    const medic = provider.addUnit();
    provider.addUnit();
    target.registered.add(medic);
    updateSquad(target.squad, 0, 2000);
    assert.equal(target.squad.healing, false);
    medic.HealingRadius = 16;
    medic.active = false;
    updateSquad(target.squad, 2000, 2000);
    assert.equal(target.squad.healing, false);
    medic.active = true;
    medic.Hostile = true;
    updateSquad(target.squad, 4000, 2000);
    assert.equal(target.squad.healing, false);
    medic.Hostile = false;
    medic.takeDamage(10);
    updateSquad(target.squad, 6000, 2000);
    assert.equal(target.squad.healing, false);
    assert.equal(recipient.health, 5);
});

test('reviving or leaving a building does not reveal incapacitated or garrisoned units', () => {
    const { squad, addUnit } = fixture();
    const unit = addUnit();
    addUnit();
    unit.takeDamage(10);
    unit.inBuilding = 'tent';
    unit.addHealth(1);
    assert.equal(unit.visible, false);
    squad.inBuilding = 'tent';
    squad.scene.Buildings.tent = Object.assign(new Sprite(), { x: 0, y: 0, Squads: [squad] });
    unit.takeDamage(1);
    squad.leaveBuilding('tent');
    assert.equal(unit.visible, false);
    assert.equal(unit.inBuilding, null);
});

test('dead attackers and dead targets cannot fire, including already queued bursts at buildings', () => {
    const { scene, addUnit } = fixture();
    const attacker = addUnit();
    const target = addUnit();
    const calls = [];
    scene.time = { delayedCall: (_delay, callback) => calls.push(callback) };
    const weapon = { name: 'rifle', cooldown: 0, range: 100 };
    attacker.Alive = false;
    attacker.attack(target, weapon);
    assert.equal(calls.length, 0);
    attacker.Alive = true;
    target.Alive = false;
    attacker.attack(target, weapon);
    assert.equal(calls.length, 0);
    const building = Object.assign(Object.create(Building.prototype), { active: true, Health: 500 });
    attacker.attack(building, weapon);
    assert.equal(calls.length, 2);
    attacker.Alive = false;
    calls.forEach(callback => callback());
    assert.equal(building.Health, 500);
    calls.length = 0;
    attacker.Alive = target.Alive = true;
    attacker.attack(target, weapon);
    target.Alive = false;
    calls.forEach(callback => callback());
    assert.equal(target.health, 10);
});

test('the projectile pool applies the sprite key selected by the weapon', () => {
    const calls = [];
    const bullet = {};
    for (const method of ['setTexture', 'setActive', 'setVisible', 'setOrigin', 'setScale', 'setDepth', 'setRotation']) {
        bullet[method] = value => {
            calls.push([method, value]);
            return bullet;
        };
    }

    let tween;
    let returnedToPool = false;
    const scene = {
        BulletPool: {
            get: (x, y) => {
                calls.push(['get', x, y]);
                return bullet;
            },
            killAndHide: value => { returnedToPool = value === bullet; }
        },
        tweens: { add: config => { tween = config; } }
    };

    GameScene.prototype.SpawnBullet.call(scene, { x: 1, y: 2 }, { x: 5, y: 6 }, 'acid');

    assert.deepEqual(calls[0], ['get', 1, 2]);
    assert.deepEqual(calls[1], ['setTexture', 'acid']);
    assert.equal(tween.targets, bullet);
    tween.onComplete();
    assert.equal(returnedToPool, true);
});

test('target selection ignores units killed after the spatial tree was built', () => {
    const { addUnit } = fixture();
    const attacker = addUnit();
    const target = addUnit();
    target.Hostile = true;
    target.getData = () => true;
    const tree = { search: () => [{ unit: target }] };
    assert.equal(attacker.findTarget(tree, 100), target);
    target.Alive = false;
    assert.equal(attacker.findTarget(tree, 100), null);
});

test('units prioritize enemy units over destroy objectives and enemies never attack buildings', () => {
    const { scene, addUnit } = fixture();
    const attacker = addUnit();
    const target = addUnit(10, 0);
    target.Hostile = true;
    target.getData = () => true;
    const building = Object.assign(Object.create(Building.prototype), {
        ID: 'objective', getBounds: () => ({ left: 15, top: -1, right: 25, bottom: 1 })
    });
    const tree = { search: () => [{ building }, { unit: target }] };
    scene.Objectives = { objective: { BuildingID: 'objective', BuildingObjType: 'Destroy' } };
    attacker.weapon = [{ name: 'rifle', cooldown: 0, range: 20 }];
    const attacks = [];
    attacker.attack = value => attacks.push(value);

    attacker.attackTargets(tree);
    assert.equal(attacks.pop(), target);
    target.inBuilding = 'shelter';
    attacker.attackTargets(tree);
    assert.equal(attacks.pop(), building);
    scene.Objectives.objective.BuildingObjType = 'Hold';
    attacker.attackTargets(tree);
    assert.equal(attacks.length, 0);
    scene.Objectives.objective.BuildingObjType = 'Destroy';
    attacker.Hostile = true;
    attacker.attackTargets(tree);
    assert.equal(attacks.length, 0);
});

test('scene updates keep casualties hidden without ending the game for a recoverable squad', () => {
    const { scene, squad, addUnit } = fixture();
    const unit = addUnit();
    const survivor = addUnit();
    unit.takeDamage(10);
    let gameOver = false;
    Object.setPrototypeOf(scene, GameScene.prototype);
    Object.assign(scene, {
        gameReady: true,
        visionMask: { clear() {}, fillStyle() {}, fillCircle() {} },
        easystar: { calculate() {} },
        input: { keyboard: { checkDown: () => false } },
        cursors: Object.fromEntries(['up', 'down', 'left', 'right'].map(key => [key, { isDown: false }])),
        DaytimeDelta: 0, Objectives: {},
        UI: { ShowGameOverScreen: () => { gameOver = true; } }
    });
    scene.update(0, 16);
    assert.equal(unit.visible, false);
    assert.equal(gameOver, false);
    assert.equal(scene.Squads.includes(squad), true);
    survivor.takeDamage(10);
    scene.update(16, 16);
    assert.equal(gameOver, true);
    assert.equal(scene.Squads.includes(squad), false);
    assert.equal(scene.Units.getChildren().length, 0);
});

test('revived members join the combat tree and active units on the next frame', () => {
    const { scene, squad, registered, addUnit, addTent } = fixture();
    addUnit();
    const casualty = addUnit();
    casualty.takeDamage(10);
    casualty.weapon = [{ name: 'rifle', cooldown: 0, range: 100 }];
    const tent = addTent();
    tent.update = () => {};
    tent.getBounds = () => ({ left: tent.x, top: tent.y, right: tent.x + tent.width, bottom: tent.y + tent.height });
    const enemyFixture = fixture(true);
    const enemy = enemyFixture.addUnit(10, 0);
    enemy.scene = scene;
    enemy.squad = null;
    enemy.onDied = null;
    enemy.weapon = [{ name: 'rifle', cooldown: 0, range: 100 }];
    registered.add(enemy);
    let indexedRevived = false;
    let revivedCanAttack = false;
    casualty.attackTargets = () => { revivedCanAttack = true; };
    enemy.attackTargets = tree => {
        indexedRevived = tree.search({ minX: -100, minY: -100, maxX: 100, maxY: 100 })
            .some(node => node.unit === casualty);
    };
    enemy.updatePursuit = () => {};
    Object.setPrototypeOf(scene, GameScene.prototype);
    Object.assign(scene, {
        gameReady: true,
        visionMask: { clear() {}, fillStyle() {}, fillCircle() {} },
        easystar: { calculate() {} },
        input: { keyboard: { checkDown: () => false } },
        cursors: Object.fromEntries(['up', 'down', 'left', 'right'].map(key => [key, { isDown: false }])),
        DaytimeDelta: -10000, Objectives: {}, SupportAbilities: {},
        UI: { ShowGameOverScreen() {} }
    });
    scene.update(0, 7000);
    assert.equal(squad.healing, true);
    assert.equal(casualty.Alive, true);
    assert.equal(indexedRevived, false);
    assert.equal(revivedCanAttack, false);
    scene.update(7000, 16);
    assert.equal(indexedRevived, true);
    assert.equal(revivedCanAttack, true);
});

test('losing the final survivor destroys a healing squad and cleans up its building, UI, and members', () => {
    const { scene, squad, registered, addUnit, addTent } = fixture();
    const first = addUnit();
    const survivor = addUnit();
    const tent = addTent();
    first.takeDamage(10);
    updateSquad(squad, 0, 6999);
    assert.equal(squad.healing, true);
    squad.inBuilding = 'tent0';
    tent.Squads.push(squad);
    squad.banner = {};
    scene.selectedSquad = squad;
    let bannerRemoved = false;
    let selectionHidden = false;
    scene.UI.removeSquadBanner = () => { bannerRemoved = true; };
    scene.UI.hideCurrentlySelected = () => { selectionHidden = true; };
    let movementStopped = false;
    first.activeTween = { stop: () => { movementStopped = true; } };
    squad.pathRequestPending = true;
    survivor.takeDamage(10);
    assert.equal(squad.healing, false);
    assert.equal(squad.healCooldownDelta, 0);
    assert.equal(scene.Squads.includes(squad), false);
    assert.equal(registered.size, 0);
    assert.equal(tent.Squads.includes(squad), false);
    assert.equal(scene.selectedSquad, null);
    assert.equal(bannerRemoved, true);
    assert.equal(selectionHidden, true);
    assert.equal(movementStopped, true);
    assert.equal(squad.pathRequestID, 1);
    assert.equal(squad.pathRequestPending, false);
    assert.equal(squad.marker.active, false);
    for (const member of [first, survivor]) {
        assert.equal(member.active, false);
        assert.equal(member.WeaponFlashLight.active, false);
        assert.equal(member.health, 0);
    }
});

test('destroying a friendly squad removes its banner and reflows the remaining squad list', () => {
    const { scene, squad, addUnit } = fixture();
    const unit = addUnit();
    const before = { Hostile: false, banner: new Sprite() };
    const after = { Hostile: false, banner: new Sprite() };
    const removedBanner = new Sprite();
    squad.banner = removedBanner;
    scene.Squads = [before, squad, { Hostile: true }, after];
    let bounds;
    scene.UI = Object.assign(Object.create(UIScene.prototype), {
        gameScene: scene,
        sidebarSquadListBG: { x: 10, y: 20 },
        squadListCamera: {
            width: 200, height: 40,
            setBounds: (...args) => { bounds = args; }
        }
    });
    unit.takeDamage(10);
    assert.equal(removedBanner.active, false);
    assert.equal(squad.banner, undefined);
    assert.equal(scene.Squads.includes(squad), false);
    assert.deepEqual([before.banner.x, before.banner.y], [12, 22]);
    assert.deepEqual([after.banner.x, after.banner.y], [12, 54]);
    assert.deepEqual(bounds, [11, 21, 200, 68]);
});
