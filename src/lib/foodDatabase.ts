export interface FoodItem {
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  /** Extra search terms (synonyms, brands, alternate spellings). */
  keywords?: string[];
}

/**
 * Curated per-serving nutrition table used for autocomplete and instant macro
 * predictions before a meal is analyzed. Values are rounded typical servings.
 */
export const FOOD_DATABASE: FoodItem[] = [
  // Protein
  { name: 'Chicken breast', serving: '100 g', calories: 165, protein: 31, carbs: 0, fats: 3.6, keywords: ['chicken', 'grilled chicken'] },
  { name: 'Chicken thigh', serving: '100 g', calories: 209, protein: 26, carbs: 0, fats: 11, keywords: ['chicken'] },
  { name: 'Turkey breast', serving: '100 g', calories: 135, protein: 30, carbs: 0, fats: 1, keywords: ['turkey'] },
  { name: 'Ground turkey', serving: '100 g', calories: 203, protein: 27, carbs: 0, fats: 10, keywords: ['turkey mince'] },
  { name: 'Lean beef steak', serving: '100 g', calories: 250, protein: 26, carbs: 0, fats: 15, keywords: ['beef', 'steak'] },
  { name: 'Ground beef (85% lean)', serving: '100 g', calories: 250, protein: 26, carbs: 0, fats: 15, keywords: ['beef', 'mince', 'hamburger meat'] },
  { name: 'Pork chop', serving: '100 g', calories: 231, protein: 26, carbs: 0, fats: 14, keywords: ['pork'] },
  { name: 'Bacon', serving: '2 slices', calories: 87, protein: 6, carbs: 0.5, fats: 7, keywords: ['pork'] },
  { name: 'Salmon', serving: '100 g', calories: 208, protein: 20, carbs: 0, fats: 13, keywords: ['fish'] },
  { name: 'Tuna, canned in water', serving: '100 g', calories: 116, protein: 26, carbs: 0, fats: 1, keywords: ['fish', 'tuna'] },
  { name: 'Shrimp', serving: '100 g', calories: 99, protein: 24, carbs: 0.2, fats: 0.3, keywords: ['prawns', 'seafood'] },
  { name: 'Eggs', serving: '2 large', calories: 143, protein: 12.6, carbs: 0.7, fats: 9.5, keywords: ['egg', 'boiled egg', 'fried egg'] },
  { name: 'Egg white', serving: '3 large', calories: 51, protein: 10.8, carbs: 0.7, fats: 0.2, keywords: ['egg'] },
  { name: 'Greek yogurt, plain', serving: '170 g cup', calories: 100, protein: 17, carbs: 6, fats: 0.7, keywords: ['yogurt', 'yoghurt'] },
  { name: 'Yogurt, whole milk', serving: '170 g cup', calories: 149, protein: 8.5, carbs: 11.4, fats: 8, keywords: ['yoghurt'] },
  { name: 'Cottage cheese', serving: '1 cup (226 g)', calories: 183, protein: 24, carbs: 8, fats: 5, keywords: ['cheese'] },
  { name: 'Milk, whole', serving: '1 cup (240 ml)', calories: 149, protein: 8, carbs: 12, fats: 8, keywords: ['dairy'] },
  { name: 'Milk, skim', serving: '1 cup (240 ml)', calories: 83, protein: 8, carbs: 12, fats: 0.2, keywords: ['dairy', 'nonfat milk'] },
  { name: 'Almond milk, unsweetened', serving: '1 cup (240 ml)', calories: 30, protein: 1, carbs: 1, fats: 2.5, keywords: ['dairy free'] },
  { name: 'Cheddar cheese', serving: '1 slice (28 g)', calories: 113, protein: 7, carbs: 0.4, fats: 9, keywords: ['cheese'] },
  { name: 'Mozzarella cheese', serving: '28 g', calories: 85, protein: 6, carbs: 0.6, fats: 6.3, keywords: ['cheese'] },
  { name: 'Feta cheese', serving: '28 g', calories: 75, protein: 4, carbs: 1.2, fats: 6, keywords: ['cheese'] },
  { name: 'Butter', serving: '1 tbsp', calories: 102, protein: 0.1, carbs: 0, fats: 11.5, keywords: ['dairy'] },
  { name: 'Tofu, firm', serving: '100 g', calories: 144, protein: 17, carbs: 3, fats: 9, keywords: ['soy', 'vegan'] },
  { name: 'Whey protein shake', serving: '1 scoop (30 g)', calories: 120, protein: 24, carbs: 3, fats: 1.5, keywords: ['protein', 'protein powder', 'whey', 'shake'] },
  { name: 'Protein bar', serving: '1 bar (60 g)', calories: 220, protein: 20, carbs: 22, fats: 7, keywords: ['protein', 'snack'] },

  // Grains & carbs
  { name: 'Oats, rolled', serving: '1/2 cup dry (40 g)', calories: 150, protein: 5, carbs: 27, fats: 3, keywords: ['oatmeal', 'porridge', 'oat'] },
  { name: 'Oatmeal, cooked', serving: '1 cup', calories: 154, protein: 5.4, carbs: 27, fats: 3, keywords: ['oats', 'porridge'] },
  { name: 'White rice, cooked', serving: '1 cup (158 g)', calories: 205, protein: 4.3, carbs: 45, fats: 0.4, keywords: ['rice'] },
  { name: 'Brown rice, cooked', serving: '1 cup (195 g)', calories: 216, protein: 5, carbs: 45, fats: 1.8, keywords: ['rice'] },
  { name: 'Quinoa, cooked', serving: '1 cup (185 g)', calories: 222, protein: 8, carbs: 39, fats: 3.6, keywords: ['grain'] },
  { name: 'Pasta, cooked', serving: '1 cup (140 g)', calories: 220, protein: 8, carbs: 43, fats: 1.3, keywords: ['spaghetti', 'penne', 'noodles'] },
  { name: 'Whole wheat pasta', serving: '1 cup (140 g)', calories: 174, protein: 7.5, carbs: 37, fats: 0.8, keywords: ['pasta', 'spaghetti'] },
  { name: 'Bread, white', serving: '1 slice (28 g)', calories: 79, protein: 2.7, carbs: 15, fats: 1, keywords: ['toast'] },
  { name: 'Bread, whole wheat', serving: '1 slice (28 g)', calories: 81, protein: 4, carbs: 14, fats: 1.1, keywords: ['toast', 'wholemeal'] },
  { name: 'Bagel, plain', serving: '1 medium (98 g)', calories: 289, protein: 11, carbs: 56, fats: 1.7, keywords: ['bread'] },
  { name: 'Tortilla, flour', serving: '1 medium (49 g)', calories: 150, protein: 4, carbs: 25, fats: 4, keywords: ['wrap'] },
  { name: 'Potato, baked', serving: '1 medium (173 g)', calories: 161, protein: 4.3, carbs: 37, fats: 0.2, keywords: ['potato'] },
  { name: 'Sweet potato, baked', serving: '1 medium (150 g)', calories: 135, protein: 2.2, carbs: 31, fats: 0.2, keywords: ['yam'] },
  { name: 'French fries', serving: 'medium serving (117 g)', calories: 365, protein: 4, carbs: 48, fats: 17, keywords: ['chips', 'fries'] },
  { name: 'Pancakes', serving: '2 medium', calories: 175, protein: 5, carbs: 29, fats: 4, keywords: ['breakfast'] },
  { name: 'Cereal, corn flakes', serving: '1 cup (28 g)', calories: 100, protein: 2, carbs: 24, fats: 0.2, keywords: ['breakfast'] },
  { name: 'Granola', serving: '1/2 cup (60 g)', calories: 240, protein: 6, carbs: 36, fats: 9, keywords: ['breakfast', 'muesli'] },

  // Fruit & vegetables
  { name: 'Banana', serving: '1 medium (118 g)', calories: 105, protein: 1.3, carbs: 27, fats: 0.4, keywords: ['fruit'] },
  { name: 'Apple', serving: '1 medium (182 g)', calories: 95, protein: 0.5, carbs: 25, fats: 0.3, keywords: ['fruit'] },
  { name: 'Orange', serving: '1 medium (131 g)', calories: 62, protein: 1.2, carbs: 15, fats: 0.2, keywords: ['fruit'] },
  { name: 'Strawberries', serving: '1 cup (144 g)', calories: 46, protein: 1, carbs: 11, fats: 0.4, keywords: ['berries', 'fruit'] },
  { name: 'Blueberries', serving: '1 cup (148 g)', calories: 84, protein: 1.1, carbs: 21, fats: 0.5, keywords: ['berries', 'fruit'] },
  { name: 'Grapes', serving: '1 cup (151 g)', calories: 104, protein: 1.1, carbs: 27, fats: 0.2, keywords: ['fruit'] },
  { name: 'Avocado', serving: '1/2 medium (68 g)', calories: 114, protein: 1.3, carbs: 6, fats: 10.5, keywords: ['fruit', 'guac'] },
  { name: 'Broccoli, cooked', serving: '1 cup (156 g)', calories: 55, protein: 3.7, carbs: 11, fats: 0.6, keywords: ['vegetable', 'veg'] },
  { name: 'Spinach, raw', serving: '2 cups (60 g)', calories: 14, protein: 1.7, carbs: 2.2, fats: 0.2, keywords: ['greens', 'vegetable'] },
  { name: 'Mixed salad greens', serving: '2 cups (85 g)', calories: 15, protein: 1.4, carbs: 2.9, fats: 0.2, keywords: ['salad', 'lettuce', 'vegetable'] },
  { name: 'Carrots', serving: '1 medium (61 g)', calories: 25, protein: 0.6, carbs: 6, fats: 0.1, keywords: ['vegetable'] },
  { name: 'Tomatoes', serving: '1 medium (123 g)', calories: 22, protein: 1.1, carbs: 4.8, fats: 0.2, keywords: ['tomato', 'vegetable'] },
  { name: 'Cucumber', serving: '1 cup sliced (104 g)', calories: 16, protein: 0.7, carbs: 3.8, fats: 0.1, keywords: ['vegetable'] },
  { name: 'Bell pepper', serving: '1 medium (119 g)', calories: 31, protein: 1.2, carbs: 7, fats: 0.3, keywords: ['capsicum', 'vegetable'] },
  { name: 'Onion', serving: '1 medium (110 g)', calories: 44, protein: 1.2, carbs: 10, fats: 0.1, keywords: ['vegetable'] },

  // Legumes, fats & spreads
  { name: 'Black beans', serving: '1 cup (172 g)', calories: 227, protein: 15, carbs: 41, fats: 0.9, keywords: ['beans', 'legume'] },
  { name: 'Chickpeas', serving: '1 cup (164 g)', calories: 269, protein: 14.5, carbs: 45, fats: 4.2, keywords: ['garbanzo', 'beans', 'legume'] },
  { name: 'Lentils, cooked', serving: '1 cup (198 g)', calories: 230, protein: 18, carbs: 40, fats: 0.8, keywords: ['legume'] },
  { name: 'Olive oil', serving: '1 tbsp', calories: 119, protein: 0, carbs: 0, fats: 13.5, keywords: ['oil'] },
  { name: 'Almonds', serving: '28 g (23 nuts)', calories: 164, protein: 6, carbs: 6, fats: 14, keywords: ['nuts'] },
  { name: 'Walnuts', serving: '28 g', calories: 185, protein: 4.3, carbs: 3.9, fats: 18.5, keywords: ['nuts'] },
  { name: 'Peanut butter', serving: '2 tbsp (32 g)', calories: 190, protein: 7, carbs: 8, fats: 16, keywords: ['peanut', 'spread'] },
  { name: 'Hummus', serving: '2 tbsp (28 g)', calories: 70, protein: 2, carbs: 4, fats: 5, keywords: ['chickpea', 'dip'] },
  { name: 'Guacamole', serving: '2 tbsp', calories: 50, protein: 0.6, carbs: 3, fats: 4.5, keywords: ['avocado', 'dip'] },
  { name: 'Honey', serving: '1 tbsp', calories: 64, protein: 0, carbs: 17, fats: 0, keywords: ['sweetener'] },
  { name: 'Sugar', serving: '1 tsp', calories: 16, protein: 0, carbs: 4, fats: 0, keywords: ['sweetener'] },
  { name: 'Ketchup', serving: '1 tbsp', calories: 19, protein: 0.3, carbs: 4.5, fats: 0, keywords: ['sauce', 'condiment'] },
  { name: 'Mayonnaise', serving: '1 tbsp', calories: 94, protein: 0.1, carbs: 0.1, fats: 10, keywords: ['mayo', 'condiment'] },
  { name: 'Ranch dressing', serving: '2 tbsp', calories: 129, protein: 0.4, carbs: 2, fats: 13.5, keywords: ['salad dressing', 'sauce'] },
  { name: 'Soy sauce', serving: '1 tbsp', calories: 8, protein: 1, carbs: 1, fats: 0, keywords: ['sauce', 'condiment'] },

  // Meals & snacks
  { name: 'Cheese pizza', serving: '1 slice', calories: 272, protein: 12, carbs: 31, fats: 11, keywords: ['pizza'] },
  { name: 'Pepperoni pizza', serving: '1 slice', calories: 285, protein: 12, carbs: 36, fats: 10, keywords: ['pizza'] },
  { name: 'Beef burger', serving: '1 burger', calories: 354, protein: 20, carbs: 29, fats: 17, keywords: ['hamburger', 'burger'] },
  { name: 'Cheeseburger', serving: '1 burger', calories: 450, protein: 25, carbs: 32, fats: 24, keywords: ['burger', 'hamburger'] },
  { name: 'Chicken sandwich', serving: '1 sandwich', calories: 420, protein: 28, carbs: 45, fats: 14, keywords: ['sandwich', 'chicken'] },
  { name: 'Hot dog', serving: '1 hot dog', calories: 290, protein: 10, carbs: 24, fats: 17, keywords: ['sausage'] },
  { name: 'Salmon sushi roll', serving: '6 pieces', calories: 290, protein: 13, carbs: 42, fats: 7, keywords: ['sushi'] },
  { name: 'Burrito', serving: '1 large', calories: 650, protein: 30, carbs: 85, fats: 22, keywords: ['mexican', 'wrap'] },
  { name: 'Chicken burrito bowl', serving: '1 bowl', calories: 625, protein: 43, carbs: 68, fats: 21, keywords: ['burrito', 'mexican', 'rice bowl'] },
  { name: 'Chicken Caesar salad', serving: '1 serving', calories: 470, protein: 35, carbs: 12, fats: 32, keywords: ['salad', 'chicken'] },
  { name: 'Greek salad', serving: '1 serving', calories: 230, protein: 8, carbs: 12, fats: 18, keywords: ['salad', 'feta'] },
  { name: 'Chicken noodle soup', serving: '1 cup', calories: 62, protein: 4, carbs: 7, fats: 2, keywords: ['soup'] },
  { name: 'Pasta with marinara', serving: '1 cup', calories: 280, protein: 10, carbs: 50, fats: 5, keywords: ['spaghetti', 'tomato sauce', 'pasta'] },
  { name: 'Spaghetti bolognese', serving: '1 plate', calories: 580, protein: 32, carbs: 70, fats: 20, keywords: ['pasta', 'spaghetti', 'meat sauce'] },
  { name: 'Chicken fried rice', serving: '1 cup', calories: 343, protein: 15, carbs: 45, fats: 11, keywords: ['rice', 'fried rice'] },
  { name: 'Chocolate chip cookie', serving: '1 cookie', calories: 150, protein: 2, carbs: 21, fats: 7, keywords: ['dessert', 'snack'] },
  { name: 'Dark chocolate', serving: '28 g', calories: 170, protein: 2, carbs: 13, fats: 12, keywords: ['dessert', 'snack'] },
  { name: 'Vanilla ice cream', serving: '1/2 cup', calories: 137, protein: 2.3, carbs: 16, fats: 7.3, keywords: ['dessert'] },

  // Drinks
  { name: 'Cola', serving: '1 can (330 ml)', calories: 139, protein: 0, carbs: 35, fats: 0, keywords: ['coke', 'soda', 'soft drink'] },
  { name: 'Orange juice', serving: '1 cup (240 ml)', calories: 112, protein: 1.7, carbs: 26, fats: 0.5, keywords: ['juice'] },
  { name: 'Coffee, black', serving: '1 cup', calories: 2, protein: 0.3, carbs: 0, fats: 0, keywords: ['espresso', 'americano'] },
  { name: 'Latte, whole milk', serving: '1 medium (350 ml)', calories: 190, protein: 10, carbs: 19, fats: 8, keywords: ['coffee'] },
  { name: 'Cappuccino', serving: '1 cup', calories: 120, protein: 6, carbs: 12, fats: 5, keywords: ['coffee'] },
  { name: 'Beer', serving: '1 can (355 ml)', calories: 153, protein: 1.6, carbs: 13, fats: 0, keywords: ['alcohol'] },
  { name: 'Red wine', serving: '1 glass (150 ml)', calories: 125, protein: 0.1, carbs: 4, fats: 0, keywords: ['alcohol'] },
];

/** Lowercase, strip accents and punctuation so "bananá" matches "banana". */
export function normalizeFoodText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function scoreFood(query: string, food: FoodItem): number {
  const name = normalizeFoodText(food.name);
  const haystack = `${name} ${normalizeFoodText((food.keywords ?? []).join(' '))}`;
  const words = haystack.split(' ').filter(Boolean);
  const tokens = query.split(' ').filter(Boolean);
  if (!tokens.length) return 0;

  let score = 0;
  if (name === query) score += 1000;
  else if (name.startsWith(query)) score += 300;
  else if (` ${name}`.includes(` ${query}`)) score += 160;

  for (const token of tokens) {
    if (words.some((word) => word === token)) score += 80;
    else if (words.some((word) => word.startsWith(token))) score += 50;
    else if (token.length >= 3 && haystack.includes(token)) score += 20;
    else return 0;
  }
  // Equal scores keep the curated catalog order, where staples come first.
  return score;
}

/** Rank foods matching every typed token (prefix/substring aware). */
export function searchFoods(query: string, limit = 6): FoodItem[] {
  const normalized = normalizeFoodText(query);
  if (!normalized) return [];
  return FOOD_DATABASE.map((food) => ({ food, score: scoreFood(normalized, food) }))
    .filter((entry) => entry.score > 0 || entry.food.name === query)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(0, limit))
    .map((entry) => entry.food);
}

/** Best match for a typed food name, used for macro estimates and offline logging. */
export function bestFoodMatch(query: string): FoodItem | null {
  return searchFoods(query, 1)[0] ?? null;
}
