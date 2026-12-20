const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const source = readFileSync(path.resolve(__dirname, '..', 'src', 'scenes', 'Game.ts'), 'utf8');
const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
}).outputText;
const moduleStub = { exports: {} };

vm.runInNewContext(code, {
    module: moduleStub,
    exports: moduleStub.exports,
    require: name => name === 'easystarjs' ? { default: require('easystarjs') } : {},
    Phaser: { Scene: class {} },
    console
});

const { GameScene } = moduleStub.exports;

function findPath(grid) {
    const scene = Object.create(GameScene.prototype);
    const pathfinder = scene.createPathfinder(grid);
    pathfinder.setAcceptableTiles([0]);
    return new Promise(resolve => {
        pathfinder.findPath(0, 0, grid[0].length - 1, grid.length - 1, pathResult => {
            resolve(pathResult && Array.from(pathResult, point => ({ x: point.x, y: point.y })));
        });
        pathfinder.calculate();
    });
}

test('pathfinder uses diagonal movement on open tiles', async () => {
    assert.deepEqual(await findPath([
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
    ]), [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 2 }
    ]);
});

test('pathfinder prevents diagonal movement through blocked corners', async () => {
    assert.equal(await findPath([
        [0, 1, 0],
        [1, 0, 0],
        [0, 0, 0]
    ]), null);
});
