export interface ResearchItem {
    Name: string;
    Description: string;
    Cost: number;
}

export const Research: Record<string, ResearchItem> = {

    // Infantry Squad Upgrades
    "upgrade_infantry_squad_capacity_1": {
        Name: "Infantry Squad Upgrade 1",
        Description: "Upgrades the Infantry Squad with an additional Rifleman.",
        Cost: 100,
    },

    "upgrade_infantry_squad_capacity_2": {
        Name: "Infantry Squad Upgrade 2",
        Description: "Upgrades the Infantry Squad with an additional Rifleman.",
        Cost: 150,
    },

    "upgrade_infantry_squad_capacity_3": {
        Name: "Infantry Squad Upgrade 3",
        Description: "Upgrades the Infantry Squad with an additional Rifleman.",
        Cost: 200,
    },

    "upgrade_infantry_squad_toughness": {
        Name: "Infantry Squad Toughness Upgrade 1",
        Description: "Upgrades the Infantry Squad with additional armor, increasing their durability.",
        Cost: 120,
    },

    "upgrade_infantry_squad_accuracy": {
        Name: "Infantry Squad Accuracy Upgrade 1",
        Description: "Upgrades the Infantry Squad with improved accuracy, increasing their effectiveness in combat.",
        Cost: 180,
    },

    // Engineer Squad Upgrades
    "upgrade_engineer_squad_capacity_1": {
        Name: "Engineer Squad Upgrade 1",
        Description: "Upgrades the Engineer Squad with an additional Engineer.",
        Cost: 80,
    },
};
