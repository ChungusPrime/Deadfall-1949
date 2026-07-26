type AbilityDefinition = {
    Name: string;
    Description: string;
    Cooldown?: number;
    Targeting?: "Point" | "Line" | "Radius";
}

//* Defines the structure of a squad definition, including its name, base units, movement speed, type, and various skills. */
type SquadDefinition = {
    //* The name of the squad */
    Name: string;
    //* The base units that make up the squad */
    BaseUnits: string[];
    //* The movement speed of the squad */
    MoveSpeed?: number;
    //* The type of the squad, which can be Infantry, Vehicle, or Artillery */
    Type?: "Infantry" | "Vehicle" | "Artillery";
    //* The scavenging skill of the squad, which affects its ability to find resources */
    ScavengingSkill?: number;
    //* The building skill of the squad, which affects its ability to construct buildings */
    BuildingSkill?: number;
    //* The production skill of the squad, which affects its ability to produce units or resources */
    ProductionSkill?: number;
    //* The deployment time of the squad, which affects how long it takes to deploy the squad */
    DeploymentTime?: number;
}

type ObjectivesList = {
    [id: string]: { 
        ID: string,
        Description: string,
        Progress: number,
        Target?: number,
        BuildingID?: string,
        Completed: boolean
    }
};

type BuildingDefinition = {
    Name: string;
    Description: string;
    SpriteFrame: number;
    ResourceProduction?: {
        [resourceName: string]: number;
    }
    SquadCapacity?: number;
}

type MapDefinition = {
    Name: string;
    Description: string;
    MaxArmyPointValue?: number;
}

/** Represents a research item. */
type ResearchItem = {
    /** The name of the research item */
    Name: string;
    /** A description of the research item */
    Description: string;
    /** The research point cost of the research item */
    Cost: number;
    /** The tier of the research item, used for progression and unlocking higher tier items */
    Tier: number;
    /** The army point value of the research item, used for calculating the total army point value of a player's army */
    PointValue: number;
    /** The related squad that this research item unlocks or upgrades, if applicable */
    RelatedSquad?: string;
    /** The related ability that this research item unlocks or upgrades, if applicable */
    RelatedAbility?: string;
    TreePosition?: { x: number, y: number }; // Optional property to define the position of the research item in a research tree
    Prerequisites?: string[]; // Optional property to define the prerequisites for unlocking this research item
}

type UnitDefinition = {
    Name: string;
    Health: number;
    Weapon: string[];
    Melee_Resistance: number;
    Ranged_Resistance: number;
    Explosive_Resistance: number;
    Weapon_Skill: number;
}

type WeaponDefinition = {
    Name: string;
    Damage: number;
    Range: number;
    Cooldown: number;
    ShotsPerAttack?: number;
    ShotDelay?: number;
    DamageRadius?: number;
    Description?: string;
    SoundKeys?: string[];
}

type BasePlayerSaveDataType = {
    Progress: {
        [mapName: string]: {
            completed: boolean;
            completedHighestDifficulty: string; // changed from number to string to allow for difficulty levels like "Easy", "Medium", "Hard"
        }
    };
    ResearchPoints: number;
    ResearchUnlocked: string[];
    AssignedResearch: string[];
}
