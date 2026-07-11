type AbilityDefinition = {
    Name: string;
    Description: string;
}

type SquadDefinition = {
    Name: string;
    BaseUnits: string[];
    MoveSpeed?: number;
    Type?: "Infantry" | "Vehicle" | "Artillery";
    ScavengingSkill?: number;
    BuildingSkill?: number;
}

type BuildingDefinition = {
    Name: string;
    Description: string;
    SpriteFrame: number;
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
}

type UnitDefinition = {
    Name: string;
    Health: number;
    Weapon: string;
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
