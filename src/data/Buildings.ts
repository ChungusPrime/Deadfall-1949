export interface BuildingDefinition {
    Name: string;
    Description: string;
    SpriteFrame: number;
}

export const Buildings: Record<string, BuildingDefinition> = {
    "Pillbox": {
        Name: "Infantry Squad Upgrade 1",
        Description: "Upgrades the Infantry Squad with an additional Rifleman.",
        SpriteFrame: 100,
    },
    "CommandBunker": {
        Name: "Command Bunker",
        Description: "Central command structure for coordinating military operations.",
        SpriteFrame: 150,
    },
    "Dwelling": {
        Name: "Dwelling",
        Description: "Residential building for housing civilians.",
        SpriteFrame: 200,
    },
    "Farm": {
        Name: "Farm",
        Description: "Produces food for the population.",
        SpriteFrame: 120,
    },
    "Chapel": {
        Name: "Chapel",
        Description: "Religious building for spiritual guidance and community gatherings.",
        SpriteFrame: 180,
    },
    "Barracks": {
        Name: "Barracks",
        Description: "Training facility for military personnel.",
        SpriteFrame: 80,
    },
};
