import { Research } from "../data/Research";

const BasePlayerSaveData: BasePlayerSaveDataType = {
    Progress: {
        "Map_01": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_02": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_03": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_04": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_05": {
            completed: false,
            completedHighestDifficulty: null,
        },
        "Map_06": {
            completed: false,
            completedHighestDifficulty: null,
        }
    },
    ResearchPoints: 1000,
    Research: Object.keys(Research).reduce((acc, key) => {
        if (Research[key].DefaultUnlocked) {
            acc[key] = { unlocked: true, assigned: true };
        } else {
            acc[key] = { unlocked: false, assigned: false };
        }
        return acc;
    }, {} as { [key: string]: { unlocked: boolean, assigned: boolean } }),
    Options: {
        'MusicVolume': 0.5,
        'SFXVolume': 0.5,
        'VoiceVolume': 0.5,
        'FriendlyUnitsAlwaysOutline': false,
        'EnemyUnitsAlwaysOutline': false
    }
};

export default BasePlayerSaveData;