import Map_01 from "./Maps/Map_01";
import Map_02 from "./Maps/Map_02";
import Map_03 from "./Maps/Map_03";
import Map_04 from "./Maps/Map_04";
import Map_05 from "./Maps/Map_05";
import Map_06 from "./Maps/Map_06";
import Map_Endless from "./Maps/Map_Endless";

export const mapFileNameToKey: Record<string, { mapKey: string, isMission: boolean, mapName: string }> = {
    'map1.json': { mapKey: 'Map1Image', isMission: true, mapName: 'Map_01' },
    'map2.json': { mapKey: 'Map2Image', isMission: true, mapName: 'Map_02' },
    'map3.json': { mapKey: 'Map3Image', isMission: true, mapName: 'Map_03' },
    'map4.json': { mapKey: 'Map4Image', isMission: true, mapName: 'Map_04' },
    'map5.json': { mapKey: 'Map5Image', isMission: true, mapName: 'Map_05' },
    'map6.json': { mapKey: 'Map6Image', isMission: true, mapName: 'Map_06' },
    'map_endless.json': { mapKey: 'MapEndlessImage', isMission: true, mapName: 'Map_Endless' },
    'map_outskirts_1.json': { mapKey: 'MapOutskirts1Image', isMission: false, mapName: "null" },
    'map_outskirts_2.json': { mapKey: 'MapOutskirts2Image', isMission: false, mapName: "null" },
    'map_outskirts_3.json': { mapKey: 'MapOutskirts3Image', isMission: false, mapName: "null" },
    'map_outskirts_4.json': { mapKey: 'MapOutskirts4Image', isMission: false, mapName: "null" },
    'map_outskirts_5.json': { mapKey: 'MapOutskirts5Image', isMission: false, mapName: "null" },
};

const NormalMaps: Record<string, MapDefinition> = {
    "Map_01": Map_01,
    "Map_02": Map_02,
    "Map_03": Map_03,
    "Map_04": Map_04,
    "Map_05": Map_05,
    "Map_06": Map_06,
};

export const normalMissionNames = Object.keys(NormalMaps);

const Maps: Record<string, MapDefinition> = {
    ...NormalMaps,
    "Map_Endless": Map_Endless,
}

export default Maps;