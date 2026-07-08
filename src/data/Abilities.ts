type AbilityDefinition = {
    Name: string;
    Description: string;
}

const Abilities: Record<string, AbilityDefinition> = {
    
    "perimeter_artillery": {
        Name: "Perimeter Artillery",
        Description: "Call in an off-map artillery strike on a targeted area, delivering several high-explosive shells to the location. Accuracy is not guaranteed, and friendly fire is possible.",
    },

    "conflagration_bomb": {
        Name: "Conflagration Bomb",
        Description: "Deploy a bomb that causes a massive fire, leaving a scorching area that damages everything within it. The fire will persist for a duration, and friendly units can be harmed if they enter the area.",
    },

}

export default Abilities;