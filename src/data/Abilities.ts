const Abilities: Record<string, AbilityDefinition> = {
    
    // Bombardment Abilities
    "perimeter_artillery": {
        Name: "Perimeter Artillery",
        Description: "Call in an off-map artillery strike on a targeted area, delivering several high-explosive shells to the location. Has high accuracy.",
        Cooldown: 30000,
        Targeting: "Radius",
        Radius: 64,
        ImpactRadius: 32,
        Staggered: true,
        Iterations: 5,
        IterationDelay: 2000
    },

    "rocket_barrage": {
        Staggered: true,
        Name: "Rocket Barrage",
        Description: "Quickly launches a huge barrage of rockets on a targeted area, delivering several many explosive rockets. Accuracy is not guaranteed, but saturation of the area is likely to cause significant damage to all units within it, including friendly units.",
        Cooldown: 30000,
        Targeting: "Radius",
        Radius: 128,
        ImpactRadius: 16,
        Iterations: 20,
        IterationDelay: 1000
    },

    // Friendly aircraft support abilities
    "carpet_bombing": {
        Name: "Carpet Bomb Run",
        Description: "Call in a bombing run from a friendly aircraft, that drops a series of high-yield bombs across a targeted line, dealing massive damage to everything in its path.",
        Cooldown: 30000,
        Targeting: "Line",
        Length: 128,
        Radius: 32,
        Staggered: true,
        Iterations: 5,
        IterationDelay: 250,
    },

    "strafing_run": {
        Name: "Strafing Run",
        Description: "Call in a strafing run from friendly aircraft, delivering a line of gunfire across a targeted line.",
        Cooldown: 30000,
        Targeting: "Line",
        Length: 128,
    },

    "stun_bombs": {
        Name: "Stun Bombs",
        Description: "Call in a single massive bomb drop from a friendly aircraft that releases a concussive blast, stunning and disorienting all units within its radius. The stun effect will last for a short duration, and friendly units can be affected if they are caught in the blast.",
        Cooldown: 30000,
        Targeting: "Point",
        Radius: 64,
    },

    "conflagration_bomb": {
        Name: "Conflagration Bomb",
        Description: "Call in a single massive bomb drop from a friendly aircraft that causes a massive fire, leaving a scorching area that damages everything within it. The fire will persist for a duration, and friendly units can be harmed if they enter the area.",
        Cooldown: 30000,
        Targeting: "Point",
        Radius: 64,
    },

    // Squad Support Abilities
    "care_package": {
        Name: "Care Package",
        Description: "Call in a transport plane that air drops a care package to a targeted area. When activated by a friendly unit, it heals all squad members in an area and grants a temporary buff to their stats.",
        Cooldown: 30000,
        Targeting: "Point",
    },

    "rallying_cry": {
        Name: "Rallying Cry",
        Description: "Inspire bravery and courage in all friendly units within a targeted area, causing them to move faster, and reduce shooting cooldowns for a short duration.",
        Cooldown: 30000,
        Targeting: "Radius",
        Radius: 64,
    },



}

export default Abilities;