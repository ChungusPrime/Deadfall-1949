const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

function loadUtils(initialData) {
    let storedData = JSON.stringify(initialData);
    const played = [];
    const source = readFileSync(path.resolve(__dirname, '..', 'src', 'utils.ts'), 'utf8');
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
    }).outputText;
    const module = { exports: {} };
    vm.runInNewContext(code, {
        module,
        exports: module.exports,
        require: () => ({}),
        localStorage: {
            getItem: () => storedData,
            setItem: (_key, value) => { storedData = value; }
        },
        Phaser: {
            Math: {
                Between: min => min,
                Linear: (start, end, amount) => start + (end - start) * amount
            }
        }
    });

    return {
        utils: module.exports,
        played,
        scene: { sound: { play: (key, config) => played.push({ key, config }) } },
        getStoredData: () => JSON.parse(storedData)
    };
}

test('volume helpers read canonical saved options and route each sound category correctly', () => {
    const { utils, scene, played } = loadUtils({
        Options: { MusicVolume: 0.2, SFXVolume: 0.3, VoiceVolume: 0.4 }
    });

    assert.equal(utils.getMusicVolume(scene), 0.2);
    assert.equal(utils.getSFXVolume(scene), 0.3);
    assert.equal(utils.getVoiceVolume(scene), 0.4);

    utils.PlayRandomClickSound(scene);
    utils.PlayRandomDeathSound(scene);
    utils.PlayRandomAcknowledgedSound(scene);

    assert.deepEqual(played.map(({ config }) => config.volume), [0.3, 0.4, 0.4]);
});

test('legacy lowercase options are preserved and migrated when a setting changes', () => {
    const { utils, scene, getStoredData } = loadUtils({
        Options: { MusicVolume: 0.5, SFXVolume: 0.5, VoiceVolume: 0.5 },
        options: { MusicVolume: 0.8, SFXVolume: 0.7 }
    });

    assert.equal(utils.getMusicVolume(scene), 0.8);
    assert.equal(utils.getSFXVolume(scene), 0.7);

    utils.setVoiceVolume(scene, 0.6);
    const saved = getStoredData();
    assert.equal(saved.options, undefined);
    assert.deepEqual(saved.Options, {
        MusicVolume: 0.8,
        SFXVolume: 0.7,
        VoiceVolume: 0.6
    });
});
