export interface FoodItem {
  name: string;
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  /** Extra search terms (synonyms, preparation styles, alternate spellings). */
  keywords?: string[];
}

/**
 * Curated per-serving nutrition table used for autocomplete and instant macro
 * predictions before a meal is analyzed. Values are rounded typical servings.
 * Preparation variants (boiled, fried, scrambled, grilled, etc.) are separate
 * entries so search predicts the right macros.
 */
export const FOOD_DATABASE: FoodItem[] = [
  // Poultry
  { name: 'Chicken breast', serving: '100 g', calories: 165, protein: 31, carbs: 0, fats: 3.6, keywords: ['chicken', 'grilled chicken', 'roasted chicken', 'skinless'] },
  { name: 'Chicken breast, grilled', serving: '100 g', calories: 165, protein: 31, carbs: 0, fats: 3.6, keywords: ['chicken', 'grilled'] },
  { name: 'Chicken breast, fried', serving: '100 g', calories: 222, protein: 24, carbs: 8, fats: 10, keywords: ['chicken', 'fried', 'breaded'] },
  { name: 'Chicken thigh', serving: '100 g', calories: 209, protein: 26, carbs: 0, fats: 11, keywords: ['chicken', 'dark meat'] },
  { name: 'Roast chicken', serving: '100 g', calories: 190, protein: 25, carbs: 0, fats: 10, keywords: ['chicken', 'rotisserie', 'roasted'] },
  { name: 'Chicken wings', serving: '4 wings', calories: 320, protein: 28, carbs: 0, fats: 22, keywords: ['chicken', 'wings', 'buffalo'] },
  { name: 'Chicken nuggets', serving: '6 pieces', calories: 280, protein: 14, carbs: 16, fats: 18, keywords: ['chicken', 'fried', 'nuggets'] },
  { name: 'Chicken shawarma', serving: '1 wrap', calories: 430, protein: 32, carbs: 42, fats: 15, keywords: ['chicken', 'kebab', 'wrap'] },
  { name: 'Turkey breast', serving: '100 g', calories: 135, protein: 30, carbs: 0, fats: 1, keywords: ['turkey'] },
  { name: 'Ground turkey', serving: '100 g', calories: 203, protein: 27, carbs: 0, fats: 10, keywords: ['turkey mince'] },
  { name: 'Turkey burger', serving: '1 burger', calories: 300, protein: 27, carbs: 28, fats: 10, keywords: ['turkey', 'burger'] },

  // Beef, pork & lamb
  { name: 'Lean beef steak', serving: '100 g', calories: 250, protein: 26, carbs: 0, fats: 15, keywords: ['beef', 'steak', 'grilled steak'] },
  { name: 'Ground beef (85% lean)', serving: '100 g', calories: 250, protein: 26, carbs: 0, fats: 15, keywords: ['beef', 'mince', 'hamburger meat'] },
  { name: 'Roast beef', serving: '100 g', calories: 170, protein: 26, carbs: 0, fats: 6, keywords: ['beef', 'roasted'] },
  { name: 'Beef jerky', serving: '28 g', calories: 116, protein: 9, carbs: 3, fats: 7, keywords: ['beef', 'snack'] },
  { name: 'Meatballs', serving: '4 meatballs', calories: 280, protein: 18, carbs: 12, fats: 17, keywords: ['beef', 'pork'] },
  { name: 'Beef stew', serving: '1 cup', calories: 220, protein: 20, carbs: 15, fats: 8, keywords: ['beef', 'soup'] },
  { name: 'Lamb chops', serving: '100 g', calories: 294, protein: 25, carbs: 0, fats: 21, keywords: ['lamb'] },
  { name: 'Pork chop', serving: '100 g', calories: 231, protein: 26, carbs: 0, fats: 14, keywords: ['pork'] },
  { name: 'Pork tenderloin', serving: '100 g', calories: 143, protein: 26, carbs: 0, fats: 4, keywords: ['pork'] },
  { name: 'Ham, sliced', serving: '2 slices', calories: 60, protein: 9, carbs: 1, fats: 2, keywords: ['pork', 'deli', 'sandwich'] },
  { name: 'Sausage, pork', serving: '1 link', calories: 210, protein: 12, carbs: 2, fats: 17, keywords: ['pork', 'breakfast sausage'] },
  { name: 'Bacon', serving: '2 slices', calories: 87, protein: 6, carbs: 0.5, fats: 7, keywords: ['pork'] },

  // Fish & seafood
  { name: 'Salmon', serving: '100 g', calories: 208, protein: 20, carbs: 0, fats: 13, keywords: ['fish', 'baked salmon', 'grilled salmon'] },
  { name: 'Smoked salmon', serving: '100 g', calories: 117, protein: 18, carbs: 0, fats: 4, keywords: ['fish', 'lox'] },
  { name: 'Tuna, canned in water', serving: '100 g', calories: 116, protein: 26, carbs: 0, fats: 1, keywords: ['fish', 'tuna'] },
  { name: 'Cod, baked', serving: '100 g', calories: 105, protein: 23, carbs: 0, fats: 0.9, keywords: ['fish', 'white fish'] },
  { name: 'Tilapia, baked', serving: '100 g', calories: 128, protein: 26, carbs: 0, fats: 2.7, keywords: ['fish', 'white fish'] },
  { name: 'Sardines, canned', serving: '1 can', calories: 208, protein: 25, carbs: 0, fats: 11, keywords: ['fish'] },
  { name: 'Fish sticks', serving: '4 pieces', calories: 280, protein: 14, carbs: 24, fats: 14, keywords: ['fish', 'fried', 'breaded'] },
  { name: 'Shrimp', serving: '100 g', calories: 99, protein: 24, carbs: 0.2, fats: 0.3, keywords: ['prawns', 'seafood', 'grilled shrimp'] },
  { name: 'Fried shrimp', serving: '100 g', calories: 242, protein: 23, carbs: 11, fats: 12, keywords: ['shrimp', 'prawns', 'fried', 'breaded'] },
  { name: 'Crab meat', serving: '100 g', calories: 97, protein: 19, carbs: 0, fats: 1.5, keywords: ['seafood'] },

  // Eggs
  { name: 'Eggs', serving: '2 large', calories: 143, protein: 12.6, carbs: 0.7, fats: 9.5, keywords: ['egg', 'whole eggs'] },
  { name: 'Egg white', serving: '3 large', calories: 51, protein: 10.8, carbs: 0.7, fats: 0.2, keywords: ['egg'] },
  { name: 'Boiled egg', serving: '1 large', calories: 78, protein: 6.3, carbs: 0.6, fats: 5.3, keywords: ['egg', 'hard boiled', 'soft boiled'] },
  { name: 'Scrambled eggs', serving: '2 large', calories: 183, protein: 12, carbs: 2, fats: 14, keywords: ['egg', 'scrambled', 'breakfast'] },
  { name: 'Fried egg', serving: '1 large', calories: 90, protein: 6.3, carbs: 0.4, fats: 6.8, keywords: ['egg', 'fried', 'sunny side up'] },
  { name: 'Poached egg', serving: '1 large', calories: 72, protein: 6.3, carbs: 0.4, fats: 4.8, keywords: ['egg', 'poached'] },
  { name: 'Omelette', serving: '2 eggs', calories: 190, protein: 13, carbs: 1.5, fats: 14.5, keywords: ['egg', 'omelet', 'breakfast'] },
  { name: 'Omelette with cheese', serving: '2 eggs', calories: 250, protein: 17, carbs: 2, fats: 19, keywords: ['egg', 'omelet', 'cheese'] },
  { name: 'Omelette, egg white', serving: '3 whites', calories: 70, protein: 12, carbs: 1, fats: 2, keywords: ['egg', 'omelet'] },
  { name: 'Egg salad', serving: '1/2 cup', calories: 220, protein: 10, carbs: 2, fats: 19, keywords: ['egg', 'salad'] },

  // Dairy
  { name: 'Greek yogurt, plain', serving: '170 g cup', calories: 100, protein: 17, carbs: 6, fats: 0.7, keywords: ['yogurt', 'yoghurt'] },
  { name: 'Greek yogurt, vanilla', serving: '170 g cup', calories: 130, protein: 12, carbs: 18, fats: 1, keywords: ['yogurt', 'yoghurt'] },
  { name: 'Yogurt, whole milk', serving: '170 g cup', calories: 149, protein: 8.5, carbs: 11.4, fats: 8, keywords: ['yoghurt'] },
  { name: 'Skyr', serving: '150 g', calories: 100, protein: 17, carbs: 6, fats: 0.2, keywords: ['yogurt', 'yoghurt', 'high protein'] },
  { name: 'Kefir', serving: '1 cup (240 ml)', calories: 110, protein: 9, carbs: 12, fats: 2.5, keywords: ['yogurt', 'drink'] },
  { name: 'Cottage cheese', serving: '1 cup (226 g)', calories: 183, protein: 24, carbs: 8, fats: 5, keywords: ['cheese'] },
  { name: 'Milk, whole', serving: '1 cup (240 ml)', calories: 149, protein: 8, carbs: 12, fats: 8, keywords: ['dairy'] },
  { name: 'Milk, 2%', serving: '1 cup (240 ml)', calories: 122, protein: 8, carbs: 12, fats: 5, keywords: ['dairy', 'reduced fat milk'] },
  { name: 'Milk, skim', serving: '1 cup (240 ml)', calories: 83, protein: 8, carbs: 12, fats: 0.2, keywords: ['dairy', 'nonfat milk'] },
  { name: 'Chocolate milk', serving: '1 cup (240 ml)', calories: 190, protein: 8, carbs: 28, fats: 5, keywords: ['dairy', 'drink'] },
  { name: 'Soy milk', serving: '1 cup (240 ml)', calories: 80, protein: 7, carbs: 4, fats: 4, keywords: ['dairy free', 'plant milk'] },
  { name: 'Oat milk', serving: '1 cup (240 ml)', calories: 120, protein: 3, carbs: 16, fats: 5, keywords: ['dairy free', 'plant milk'] },
  { name: 'Almond milk, unsweetened', serving: '1 cup (240 ml)', calories: 30, protein: 1, carbs: 1, fats: 2.5, keywords: ['dairy free', 'plant milk'] },
  { name: 'Cheddar cheese', serving: '1 slice (28 g)', calories: 113, protein: 7, carbs: 0.4, fats: 9, keywords: ['cheese'] },
  { name: 'Mozzarella cheese', serving: '28 g', calories: 85, protein: 6, carbs: 0.6, fats: 6.3, keywords: ['cheese'] },
  { name: 'Feta cheese', serving: '28 g', calories: 75, protein: 4, carbs: 1.2, fats: 6, keywords: ['cheese'] },
  { name: 'American cheese', serving: '1 slice', calories: 104, protein: 6, carbs: 1, fats: 8, keywords: ['cheese'] },
  { name: 'String cheese', serving: '1 stick', calories: 80, protein: 7, carbs: 1, fats: 6, keywords: ['cheese', 'snack'] },
  { name: 'Parmesan cheese', serving: '1 tbsp', calories: 21, protein: 1.4, carbs: 0.2, fats: 1.4, keywords: ['cheese'] },
  { name: 'Ricotta cheese', serving: '1/2 cup', calories: 170, protein: 14, carbs: 6, fats: 10, keywords: ['cheese'] },
  { name: 'Cream cheese', serving: '2 tbsp', calories: 100, protein: 2, carbs: 2, fats: 10, keywords: ['cheese', 'spread'] },
  { name: 'Sour cream', serving: '2 tbsp', calories: 60, protein: 1, carbs: 2, fats: 5, keywords: ['dairy'] },
  { name: 'Butter', serving: '1 tbsp', calories: 102, protein: 0.1, carbs: 0, fats: 11.5, keywords: ['dairy'] },

  // Plant protein
  { name: 'Tofu, firm', serving: '100 g', calories: 144, protein: 17, carbs: 3, fats: 9, keywords: ['soy', 'vegan'] },
  { name: 'Tempeh', serving: '100 g', calories: 192, protein: 20, carbs: 8, fats: 11, keywords: ['soy', 'vegan'] },
  { name: 'Seitan', serving: '100 g', calories: 141, protein: 25, carbs: 4, fats: 2, keywords: ['wheat protein', 'vegan'] },
  { name: 'Edamame', serving: '1 cup', calories: 188, protein: 18, carbs: 14, fats: 8, keywords: ['soy', 'beans', 'vegan'] },
  { name: 'Veggie burger', serving: '1 patty', calories: 124, protein: 12, carbs: 10, fats: 4, keywords: ['veggie', 'burger', 'plant based'] },
  { name: 'Black bean burger', serving: '1 patty', calories: 190, protein: 11, carbs: 28, fats: 5, keywords: ['veggie', 'burger', 'bean'] },
  { name: 'Falafel', serving: '4 pieces', calories: 225, protein: 8, carbs: 22, fats: 12, keywords: ['chickpea', 'vegan'] },
  { name: 'Whey protein shake', serving: '1 scoop (30 g)', calories: 120, protein: 24, carbs: 3, fats: 1.5, keywords: ['protein', 'protein powder', 'whey', 'shake'] },
  { name: 'Casein protein shake', serving: '1 scoop (30 g)', calories: 110, protein: 24, carbs: 2, fats: 1, keywords: ['protein', 'protein powder', 'casein', 'shake'] },
  { name: 'Plant protein shake', serving: '1 scoop (30 g)', calories: 130, protein: 21, carbs: 6, fats: 2.5, keywords: ['protein', 'protein powder', 'vegan', 'shake'] },
  { name: 'Protein bar', serving: '1 bar (60 g)', calories: 220, protein: 20, carbs: 22, fats: 7, keywords: ['protein', 'snack'] },
  { name: 'Protein smoothie', serving: '1 serving', calories: 280, protein: 30, carbs: 25, fats: 5, keywords: ['protein', 'shake', 'smoothie'] },

  // Grains, bread & pasta
  { name: 'Oats, rolled', serving: '1/2 cup dry (40 g)', calories: 150, protein: 5, carbs: 27, fats: 3, keywords: ['oatmeal', 'porridge', 'oat'] },
  { name: 'Oatmeal, cooked', serving: '1 cup', calories: 154, protein: 5.4, carbs: 27, fats: 3, keywords: ['oats', 'porridge'] },
  { name: 'Oatmeal, instant packet', serving: '1 packet', calories: 158, protein: 4, carbs: 32, fats: 2, keywords: ['oats', 'flavored oatmeal'] },
  { name: 'Overnight oats', serving: '1 jar', calories: 350, protein: 14, carbs: 50, fats: 11, keywords: ['oats', 'breakfast'] },
  { name: 'Muesli', serving: '1/2 cup (60 g)', calories: 190, protein: 5, carbs: 33, fats: 5, keywords: ['cereal', 'breakfast'] },
  { name: 'Granola', serving: '1/2 cup (60 g)', calories: 240, protein: 6, carbs: 36, fats: 9, keywords: ['breakfast', 'cereal'] },
  { name: 'Cereal, corn flakes', serving: '1 cup (28 g)', calories: 100, protein: 2, carbs: 24, fats: 0.2, keywords: ['breakfast'] },
  { name: 'Cereal, oat rings', serving: '1 cup (28 g)', calories: 100, protein: 3, carbs: 20, fats: 2, keywords: ['breakfast', 'cheerios'] },
  { name: 'White rice, cooked', serving: '1 cup (158 g)', calories: 205, protein: 4.3, carbs: 45, fats: 0.4, keywords: ['rice', 'boiled rice', 'steamed rice'] },
  { name: 'Brown rice, cooked', serving: '1 cup (195 g)', calories: 216, protein: 5, carbs: 45, fats: 1.8, keywords: ['rice'] },
  { name: 'Jasmine rice, cooked', serving: '1 cup (158 g)', calories: 205, protein: 4.3, carbs: 45, fats: 0.4, keywords: ['rice', 'white rice'] },
  { name: 'Quinoa, cooked', serving: '1 cup (185 g)', calories: 222, protein: 8, carbs: 39, fats: 3.6, keywords: ['grain'] },
  { name: 'Couscous, cooked', serving: '1 cup (157 g)', calories: 176, protein: 6, carbs: 36, fats: 0.3, keywords: ['grain'] },
  { name: 'Bulgur, cooked', serving: '1 cup (182 g)', calories: 151, protein: 5.6, carbs: 34, fats: 0.4, keywords: ['grain'] },
  { name: 'Barley, cooked', serving: '1 cup (157 g)', calories: 193, protein: 3.5, carbs: 44, fats: 0.7, keywords: ['grain'] },
  { name: 'Buckwheat, cooked', serving: '1 cup (168 g)', calories: 155, protein: 5.7, carbs: 33, fats: 1, keywords: ['kasha', 'grain'] },
  { name: 'Millet, cooked', serving: '1 cup (174 g)', calories: 207, protein: 6, carbs: 41, fats: 1.7, keywords: ['grain'] },
  { name: 'Polenta', serving: '1 cup', calories: 143, protein: 3, carbs: 30, fats: 1, keywords: ['cornmeal'] },
  { name: 'Pasta, cooked', serving: '1 cup (140 g)', calories: 220, protein: 8, carbs: 43, fats: 1.3, keywords: ['spaghetti', 'penne', 'noodles', 'boiled pasta'] },
  { name: 'Whole wheat pasta', serving: '1 cup (140 g)', calories: 174, protein: 7.5, carbs: 37, fats: 0.8, keywords: ['pasta', 'spaghetti'] },
  { name: 'Noodles, egg', serving: '1 cup (160 g)', calories: 221, protein: 7, carbs: 40, fats: 3, keywords: ['egg noodles', 'pasta'] },
  { name: 'Rice noodles, cooked', serving: '1 cup (176 g)', calories: 165, protein: 3, carbs: 37, fats: 0.6, keywords: ['noodles', 'pho', 'pad thai'] },
  { name: 'Soba noodles, cooked', serving: '1 cup (114 g)', calories: 113, protein: 5, carbs: 24, fats: 0.2, keywords: ['noodles', 'buckwheat'] },
  { name: 'Ramen noodles', serving: '1 packet', calories: 380, protein: 10, carbs: 52, fats: 14, keywords: ['noodles', 'instant noodles', 'soup'] },
  { name: 'Bread, white', serving: '1 slice (28 g)', calories: 79, protein: 2.7, carbs: 15, fats: 1, keywords: ['toast'] },
  { name: 'Bread, whole wheat', serving: '1 slice (28 g)', calories: 81, protein: 4, carbs: 14, fats: 1.1, keywords: ['toast', 'wholemeal'] },
  { name: 'Sourdough bread', serving: '1 slice (50 g)', calories: 130, protein: 5, carbs: 25, fats: 0.8, keywords: ['toast', 'bread'] },
  { name: 'Baguette', serving: '1 slice', calories: 80, protein: 2.7, carbs: 15, fats: 0.5, keywords: ['bread'] },
  { name: 'Dinner roll', serving: '1 roll', calories: 85, protein: 2.4, carbs: 15, fats: 2, keywords: ['bread'] },
  { name: 'Bagel, plain', serving: '1 medium (98 g)', calories: 289, protein: 11, carbs: 56, fats: 1.7, keywords: ['bread'] },
  { name: 'Bagel, whole wheat', serving: '1 medium (98 g)', calories: 250, protein: 10, carbs: 48, fats: 2, keywords: ['bread'] },
  { name: 'English muffin', serving: '1 muffin', calories: 134, protein: 4.4, carbs: 26, fats: 1, keywords: ['bread', 'breakfast'] },
  { name: 'Croissant', serving: '1 medium', calories: 272, protein: 5, carbs: 31, fats: 15, keywords: ['pastry', 'breakfast'] },
  { name: 'Pita bread', serving: '1 pita', calories: 165, protein: 5.5, carbs: 33, fats: 0.7, keywords: ['bread', 'flatbread'] },
  { name: 'Naan', serving: '1 piece', calories: 260, protein: 8, carbs: 45, fats: 5, keywords: ['bread', 'flatbread'] },
  { name: 'Tortilla, flour', serving: '1 medium (49 g)', calories: 150, protein: 4, carbs: 25, fats: 4, keywords: ['wrap', 'flatbread'] },
  { name: 'Tortilla, corn', serving: '1 tortilla', calories: 56, protein: 1.5, carbs: 12, fats: 0.7, keywords: ['wrap', 'flatbread'] },
  { name: 'Hamburger bun', serving: '1 bun', calories: 120, protein: 4, carbs: 21, fats: 2, keywords: ['bread'] },
  { name: 'Hot dog bun', serving: '1 bun', calories: 115, protein: 4, carbs: 21, fats: 2, keywords: ['bread'] },
  { name: 'Cornbread', serving: '1 piece', calories: 200, protein: 4, carbs: 30, fats: 7, keywords: ['bread'] },
  { name: 'Garlic bread', serving: '1 slice', calories: 150, protein: 3, carbs: 18, fats: 7, keywords: ['bread'] },
  { name: 'Rice cakes', serving: '2 cakes', calories: 70, protein: 1.5, carbs: 14, fats: 0.6, keywords: ['snack', 'crispbread'] },
  { name: 'Corn tortilla chips', serving: '28 g', calories: 140, protein: 2, carbs: 18, fats: 7, keywords: ['chips', 'nachos', 'snack'] },

  // Potatoes & starchy sides
  { name: 'Potato, baked', serving: '1 medium (173 g)', calories: 161, protein: 4.3, carbs: 37, fats: 0.2, keywords: ['potato'] },
  { name: 'Potato, boiled', serving: '1 medium (173 g)', calories: 130, protein: 3, carbs: 30, fats: 0.2, keywords: ['potato'] },
  { name: 'Mashed potatoes', serving: '1 cup', calories: 237, protein: 4.3, carbs: 35, fats: 9, keywords: ['potato', 'mash'] },
  { name: 'Roasted potatoes', serving: '1 cup', calories: 190, protein: 4, carbs: 32, fats: 6, keywords: ['potato', 'roasted'] },
  { name: 'Sweet potato, baked', serving: '1 medium (150 g)', calories: 135, protein: 2.2, carbs: 31, fats: 0.2, keywords: ['yam'] },
  { name: 'Sweet potato fries', serving: '100 g', calories: 190, protein: 2, carbs: 30, fats: 7, keywords: ['fries', 'sweet potato'] },
  { name: 'French fries', serving: 'medium serving (117 g)', calories: 365, protein: 4, carbs: 48, fats: 17, keywords: ['chips', 'fries', 'fried'] },
  { name: 'Hash browns', serving: '1 cup', calories: 265, protein: 3, carbs: 35, fats: 13, keywords: ['potato', 'breakfast'] },
  { name: 'Potato chips', serving: '28 g bag', calories: 152, protein: 2, carbs: 15, fats: 9, keywords: ['crisps', 'chips', 'snack'] },
  { name: 'Potato salad', serving: '1 cup', calories: 358, protein: 4, carbs: 30, fats: 25, keywords: ['potato', 'salad'] },

  // Fruit
  { name: 'Banana', serving: '1 medium (118 g)', calories: 105, protein: 1.3, carbs: 27, fats: 0.4, keywords: ['fruit'] },
  { name: 'Apple', serving: '1 medium (182 g)', calories: 95, protein: 0.5, carbs: 25, fats: 0.3, keywords: ['fruit'] },
  { name: 'Orange', serving: '1 medium (131 g)', calories: 62, protein: 1.2, carbs: 15, fats: 0.2, keywords: ['fruit'] },
  { name: 'Mandarin', serving: '1 medium', calories: 47, protein: 0.7, carbs: 12, fats: 0.3, keywords: ['fruit', 'tangerine', 'clementine'] },
  { name: 'Grapefruit', serving: '1/2 medium', calories: 52, protein: 1, carbs: 13, fats: 0.2, keywords: ['fruit'] },
  { name: 'Strawberries', serving: '1 cup (144 g)', calories: 46, protein: 1, carbs: 11, fats: 0.4, keywords: ['berries', 'fruit'] },
  { name: 'Blueberries', serving: '1 cup (148 g)', calories: 84, protein: 1.1, carbs: 21, fats: 0.5, keywords: ['berries', 'fruit'] },
  { name: 'Raspberries', serving: '1 cup (123 g)', calories: 64, protein: 1.5, carbs: 15, fats: 0.8, keywords: ['berries', 'fruit'] },
  { name: 'Blackberries', serving: '1 cup (144 g)', calories: 62, protein: 2, carbs: 14, fats: 0.7, keywords: ['berries', 'fruit'] },
  { name: 'Grapes', serving: '1 cup (151 g)', calories: 104, protein: 1.1, carbs: 27, fats: 0.2, keywords: ['fruit'] },
  { name: 'Mango', serving: '1 cup (165 g)', calories: 99, protein: 1.4, carbs: 25, fats: 0.6, keywords: ['fruit'] },
  { name: 'Pineapple', serving: '1 cup (165 g)', calories: 82, protein: 0.9, carbs: 22, fats: 0.2, keywords: ['fruit'] },
  { name: 'Watermelon', serving: '1 cup (152 g)', calories: 46, protein: 0.9, carbs: 12, fats: 0.2, keywords: ['fruit', 'melon'] },
  { name: 'Cantaloupe', serving: '1 cup (160 g)', calories: 54, protein: 1.3, carbs: 13, fats: 0.3, keywords: ['fruit', 'melon'] },
  { name: 'Kiwi', serving: '1 medium', calories: 42, protein: 0.8, carbs: 10, fats: 0.4, keywords: ['fruit'] },
  { name: 'Peach', serving: '1 medium', calories: 59, protein: 1.4, carbs: 14, fats: 0.4, keywords: ['fruit'] },
  { name: 'Pear', serving: '1 medium', calories: 101, protein: 0.6, carbs: 27, fats: 0.2, keywords: ['fruit'] },
  { name: 'Cherries', serving: '1 cup (154 g)', calories: 97, protein: 1.6, carbs: 25, fats: 0.3, keywords: ['fruit'] },
  { name: 'Avocado', serving: '1/2 medium (68 g)', calories: 114, protein: 1.3, carbs: 6, fats: 10.5, keywords: ['fruit', 'guac'] },
  { name: 'Raisins', serving: '1/4 cup (43 g)', calories: 120, protein: 1.3, carbs: 32, fats: 0.2, keywords: ['dried fruit'] },
  { name: 'Dates', serving: '2 Medjool', calories: 133, protein: 1.8, carbs: 36, fats: 0.2, keywords: ['dried fruit'] },
  { name: 'Dried cranberries', serving: '1/4 cup', calories: 123, protein: 0, carbs: 33, fats: 0.2, keywords: ['dried fruit'] },
  { name: 'Fruit salad', serving: '1 cup', calories: 100, protein: 1, carbs: 25, fats: 0.5, keywords: ['fruit', 'bowl'] },

  // Vegetables
  { name: 'Broccoli, cooked', serving: '1 cup (156 g)', calories: 55, protein: 3.7, carbs: 11, fats: 0.6, keywords: ['vegetable', 'veg', 'steamed'] },
  { name: 'Broccoli, raw', serving: '1 cup (91 g)', calories: 31, protein: 2.6, carbs: 6, fats: 0.3, keywords: ['vegetable', 'veg'] },
  { name: 'Cauliflower, cooked', serving: '1 cup (124 g)', calories: 29, protein: 2.3, carbs: 5, fats: 0.6, keywords: ['vegetable', 'veg'] },
  { name: 'Green beans', serving: '1 cup (125 g)', calories: 44, protein: 2.4, carbs: 10, fats: 0.4, keywords: ['vegetable', 'veg'] },
  { name: 'Zucchini', serving: '1 medium (196 g)', calories: 33, protein: 2.4, carbs: 6, fats: 0.6, keywords: ['courgette', 'vegetable'] },
  { name: 'Mushrooms', serving: '1 cup (70 g)', calories: 21, protein: 3, carbs: 3, fats: 0.3, keywords: ['vegetable'] },
  { name: 'Brussels sprouts', serving: '1 cup (156 g)', calories: 56, protein: 4, carbs: 11, fats: 0.8, keywords: ['vegetable', 'veg'] },
  { name: 'Asparagus', serving: '1 cup (134 g)', calories: 27, protein: 3, carbs: 5, fats: 0.2, keywords: ['vegetable', 'veg'] },
  { name: 'Cabbage', serving: '1 cup (89 g)', calories: 22, protein: 1, carbs: 5, fats: 0.1, keywords: ['vegetable', 'veg'] },
  { name: 'Kale', serving: '1 cup (21 g)', calories: 8, protein: 0.7, carbs: 1, fats: 0.1, keywords: ['greens', 'vegetable'] },
  { name: 'Spinach, raw', serving: '2 cups (60 g)', calories: 14, protein: 1.7, carbs: 2.2, fats: 0.2, keywords: ['greens', 'vegetable'] },
  { name: 'Spinach, cooked', serving: '1 cup (180 g)', calories: 41, protein: 5.3, carbs: 6.8, fats: 0.5, keywords: ['greens', 'vegetable'] },
  { name: 'Mixed salad greens', serving: '2 cups (85 g)', calories: 15, protein: 1.4, carbs: 2.9, fats: 0.2, keywords: ['salad', 'lettuce', 'vegetable'] },
  { name: 'Lettuce', serving: '1 cup (36 g)', calories: 5, protein: 0.5, carbs: 1, fats: 0.1, keywords: ['salad', 'vegetable'] },
  { name: 'Carrots', serving: '1 medium (61 g)', calories: 25, protein: 0.6, carbs: 6, fats: 0.1, keywords: ['vegetable'] },
  { name: 'Tomatoes', serving: '1 medium (123 g)', calories: 22, protein: 1.1, carbs: 4.8, fats: 0.2, keywords: ['tomato', 'vegetable'] },
  { name: 'Cucumber', serving: '1 cup sliced (104 g)', calories: 16, protein: 0.7, carbs: 3.8, fats: 0.1, keywords: ['vegetable'] },
  { name: 'Bell pepper', serving: '1 medium (119 g)', calories: 31, protein: 1.2, carbs: 7, fats: 0.3, keywords: ['capsicum', 'vegetable'] },
  { name: 'Onion', serving: '1 medium (110 g)', calories: 44, protein: 1.2, carbs: 10, fats: 0.1, keywords: ['vegetable'] },
  { name: 'Peas', serving: '1 cup (160 g)', calories: 134, protein: 9, carbs: 25, fats: 0.4, keywords: ['green peas', 'vegetable'] },
  { name: 'Corn', serving: '1 cup (164 g)', calories: 132, protein: 5, carbs: 29, fats: 1.8, keywords: ['sweetcorn', 'vegetable'] },
  { name: 'Corn on the cob', serving: '1 ear', calories: 88, protein: 3.3, carbs: 19, fats: 1.4, keywords: ['sweetcorn', 'vegetable'] },
  { name: 'Butternut squash', serving: '1 cup (140 g)', calories: 82, protein: 1.8, carbs: 21, fats: 0.2, keywords: ['squash', 'vegetable'] },
  { name: 'Eggplant', serving: '1 cup (82 g)', calories: 33, protein: 1, carbs: 8, fats: 0.2, keywords: ['aubergine', 'vegetable'] },
  { name: 'Beets', serving: '1 cup (136 g)', calories: 58, protein: 2.2, carbs: 13, fats: 0.2, keywords: ['beetroot', 'vegetable'] },
  { name: 'Celery', serving: '1 cup (101 g)', calories: 16, protein: 0.7, carbs: 3, fats: 0.2, keywords: ['vegetable', 'snack'] },
  { name: 'Roasted vegetables', serving: '1 cup', calories: 100, protein: 3, carbs: 15, fats: 4, keywords: ['vegetable', 'veg', 'medley'] },
  { name: 'Coleslaw', serving: '1/2 cup', calories: 75, protein: 1, carbs: 8, fats: 5, keywords: ['cabbage', 'salad', 'side'] },
  { name: 'Baba ganoush', serving: '2 tbsp', calories: 60, protein: 1.5, carbs: 4, fats: 4.5, keywords: ['eggplant', 'dip'] },

  // Legumes
  { name: 'Black beans', serving: '1 cup (172 g)', calories: 227, protein: 15, carbs: 41, fats: 0.9, keywords: ['beans', 'legume'] },
  { name: 'Chickpeas', serving: '1 cup (164 g)', calories: 269, protein: 14.5, carbs: 45, fats: 4.2, keywords: ['garbanzo', 'beans', 'legume'] },
  { name: 'Pinto beans', serving: '1 cup (171 g)', calories: 245, protein: 15, carbs: 45, fats: 1, keywords: ['beans', 'legume'] },
  { name: 'Kidney beans', serving: '1 cup (177 g)', calories: 225, protein: 15, carbs: 40, fats: 0.9, keywords: ['beans', 'legume'] },
  { name: 'Navy beans', serving: '1 cup (182 g)', calories: 255, protein: 15, carbs: 47, fats: 1, keywords: ['beans', 'legume'] },
  { name: 'Refried beans', serving: '1 cup (241 g)', calories: 218, protein: 13, carbs: 34, fats: 5, keywords: ['beans', 'mexican'] },
  { name: 'Baked beans', serving: '1 cup (254 g)', calories: 239, protein: 12, carbs: 44, fats: 2, keywords: ['beans', 'legume'] },
  { name: 'Lentils, cooked', serving: '1 cup (198 g)', calories: 230, protein: 18, carbs: 40, fats: 0.8, keywords: ['legume', 'dal'] },
  { name: 'Soybeans, cooked', serving: '1 cup (172 g)', calories: 298, protein: 31, carbs: 15, fats: 15, keywords: ['soy', 'beans', 'edamame'] },

  // Nuts, seeds, oils & spreads
  { name: 'Olive oil', serving: '1 tbsp', calories: 119, protein: 0, carbs: 0, fats: 13.5, keywords: ['oil', 'cooking oil'] },
  { name: 'Coconut oil', serving: '1 tbsp', calories: 117, protein: 0, carbs: 0, fats: 13.5, keywords: ['oil', 'cooking oil'] },
  { name: 'Almonds', serving: '28 g (23 nuts)', calories: 164, protein: 6, carbs: 6, fats: 14, keywords: ['nuts'] },
  { name: 'Cashews', serving: '28 g', calories: 157, protein: 5, carbs: 9, fats: 12, keywords: ['nuts'] },
  { name: 'Pistachios', serving: '28 g', calories: 159, protein: 6, carbs: 8, fats: 13, keywords: ['nuts'] },
  { name: 'Walnuts', serving: '28 g', calories: 185, protein: 4.3, carbs: 3.9, fats: 18.5, keywords: ['nuts'] },
  { name: 'Pecans', serving: '28 g', calories: 196, protein: 2.6, carbs: 4, fats: 20, keywords: ['nuts'] },
  { name: 'Macadamia nuts', serving: '28 g', calories: 204, protein: 2.2, carbs: 4, fats: 21, keywords: ['nuts'] },
  { name: 'Peanuts', serving: '28 g', calories: 161, protein: 7, carbs: 5, fats: 14, keywords: ['nuts'] },
  { name: 'Pumpkin seeds', serving: '28 g', calories: 151, protein: 7, carbs: 5, fats: 12, keywords: ['seeds', 'pepitas'] },
  { name: 'Sunflower seeds', serving: '28 g', calories: 165, protein: 5.5, carbs: 6.8, fats: 14, keywords: ['seeds'] },
  { name: 'Chia seeds', serving: '2 tbsp', calories: 138, protein: 5, carbs: 12, fats: 9, keywords: ['seeds'] },
  { name: 'Flax seeds', serving: '2 tbsp', calories: 110, protein: 3.8, carbs: 6, fats: 8.7, keywords: ['seeds', 'linseed'] },
  { name: 'Trail mix', serving: '1/4 cup', calories: 173, protein: 5, carbs: 17, fats: 11, keywords: ['nuts', 'snack'] },
  { name: 'Peanut butter', serving: '2 tbsp (32 g)', calories: 190, protein: 7, carbs: 8, fats: 16, keywords: ['peanut', 'spread'] },
  { name: 'Almond butter', serving: '2 tbsp', calories: 180, protein: 7, carbs: 6, fats: 16, keywords: ['almond', 'spread'] },
  { name: 'Tahini', serving: '2 tbsp', calories: 178, protein: 5, carbs: 6, fats: 16, keywords: ['sesame', 'spread'] },
  { name: 'Hummus', serving: '2 tbsp (28 g)', calories: 70, protein: 2, carbs: 4, fats: 5, keywords: ['chickpea', 'dip'] },
  { name: 'Guacamole', serving: '2 tbsp', calories: 50, protein: 0.6, carbs: 3, fats: 4.5, keywords: ['avocado', 'dip'] },
  { name: 'Tzatziki', serving: '2 tbsp', calories: 35, protein: 1.5, carbs: 2, fats: 2.5, keywords: ['yogurt', 'dip', 'sauce'] },
  { name: 'Pesto', serving: '1 tbsp', calories: 76, protein: 1.5, carbs: 1, fats: 7, keywords: ['basil', 'sauce'] },
  { name: 'Salsa', serving: '2 tbsp', calories: 10, protein: 0.5, carbs: 2, fats: 0, keywords: ['tomato', 'dip', 'mexican'] },
  { name: 'Honey', serving: '1 tbsp', calories: 64, protein: 0, carbs: 17, fats: 0, keywords: ['sweetener'] },
  { name: 'Maple syrup', serving: '1 tbsp', calories: 52, protein: 0, carbs: 13, fats: 0, keywords: ['sweetener', 'syrup'] },
  { name: 'Jam', serving: '1 tbsp', calories: 56, protein: 0, carbs: 14, fats: 0, keywords: ['jelly', 'spread'] },
  { name: 'Nutella', serving: '2 tbsp', calories: 200, protein: 2, carbs: 21, fats: 12, keywords: ['chocolate spread', 'hazelnut'] },
  { name: 'Sugar', serving: '1 tsp', calories: 16, protein: 0, carbs: 4, fats: 0, keywords: ['sweetener'] },
  { name: 'Ketchup', serving: '1 tbsp', calories: 19, protein: 0.3, carbs: 4.5, fats: 0, keywords: ['sauce', 'condiment'] },
  { name: 'Mayonnaise', serving: '1 tbsp', calories: 94, protein: 0.1, carbs: 0.1, fats: 10, keywords: ['mayo', 'condiment'] },
  { name: 'Ranch dressing', serving: '2 tbsp', calories: 129, protein: 0.4, carbs: 2, fats: 13.5, keywords: ['salad dressing', 'sauce'] },
  { name: 'BBQ sauce', serving: '2 tbsp', calories: 59, protein: 0.2, carbs: 14, fats: 0.2, keywords: ['barbecue', 'sauce', 'condiment'] },
  { name: 'Soy sauce', serving: '1 tbsp', calories: 8, protein: 1, carbs: 1, fats: 0, keywords: ['sauce', 'condiment'] },

  // Breakfast & baked goods
  { name: 'Pancakes', serving: '2 medium', calories: 175, protein: 5, carbs: 29, fats: 4, keywords: ['breakfast', 'hotcakes'] },
  { name: 'Waffle', serving: '1 waffle', calories: 220, protein: 6, carbs: 30, fats: 9, keywords: ['breakfast'] },
  { name: 'French toast', serving: '2 slices', calories: 300, protein: 12, carbs: 36, fats: 12, keywords: ['breakfast', 'egg'] },
  { name: 'Breakfast burrito', serving: '1 burrito', calories: 550, protein: 25, carbs: 50, fats: 27, keywords: ['egg', 'burrito', 'breakfast'] },
  { name: 'Avocado toast', serving: '1 slice', calories: 250, protein: 7, carbs: 26, fats: 14, keywords: ['breakfast', 'toast', 'avocado'] },
  { name: 'Smoothie bowl', serving: '1 bowl', calories: 320, protein: 12, carbs: 55, fats: 7, keywords: ['breakfast', 'fruit', 'smoothie'] },
  { name: 'Yogurt parfait', serving: '1 serving', calories: 250, protein: 15, carbs: 35, fats: 6, keywords: ['yogurt', 'granola', 'breakfast'] },
  { name: 'Banana bread', serving: '1 slice', calories: 200, protein: 3, carbs: 32, fats: 7, keywords: ['bread', 'baked'] },
  { name: 'Muffin', serving: '1 medium', calories: 380, protein: 5, carbs: 52, fats: 16, keywords: ['baked', 'breakfast', 'blueberry muffin'] },
  { name: 'Glazed donut', serving: '1 donut', calories: 260, protein: 4, carbs: 31, fats: 14, keywords: ['doughnut', 'dessert', 'breakfast'] },
  { name: 'Plain bagel with cream cheese', serving: '1 bagel', calories: 390, protein: 13, carbs: 58, fats: 12, keywords: ['breakfast', 'bagel'] },

  // Meals, sandwiches & takeaway
  { name: 'Cheese pizza', serving: '1 slice', calories: 272, protein: 12, carbs: 31, fats: 11, keywords: ['pizza'] },
  { name: 'Pepperoni pizza', serving: '1 slice', calories: 285, protein: 12, carbs: 36, fats: 10, keywords: ['pizza'] },
  { name: 'Margherita pizza', serving: '1 slice', calories: 250, protein: 11, carbs: 34, fats: 8, keywords: ['pizza'] },
  { name: 'Beef burger', serving: '1 burger', calories: 354, protein: 20, carbs: 29, fats: 17, keywords: ['hamburger', 'burger'] },
  { name: 'Cheeseburger', serving: '1 burger', calories: 450, protein: 25, carbs: 32, fats: 24, keywords: ['burger', 'hamburger'] },
  { name: 'Chicken burger', serving: '1 burger', calories: 400, protein: 26, carbs: 40, fats: 14, keywords: ['burger', 'chicken', 'sandwich'] },
  { name: 'Tuna sandwich', serving: '1 sandwich', calories: 430, protein: 32, carbs: 45, fats: 16, keywords: ['sandwich', 'tuna', 'lunch'] },
  { name: 'Turkey sandwich', serving: '1 sandwich', calories: 380, protein: 25, carbs: 45, fats: 11, keywords: ['sandwich', 'turkey', 'lunch'] },
  { name: 'Chicken sandwich', serving: '1 sandwich', calories: 420, protein: 28, carbs: 45, fats: 14, keywords: ['sandwich', 'chicken', 'lunch'] },
  { name: 'Grilled cheese sandwich', serving: '1 sandwich', calories: 400, protein: 14, carbs: 40, fats: 20, keywords: ['sandwich', 'cheese', 'toastie'] },
  { name: 'BLT sandwich', serving: '1 sandwich', calories: 420, protein: 15, carbs: 40, fats: 22, keywords: ['sandwich', 'bacon'] },
  { name: 'Club sandwich', serving: '1 sandwich', calories: 590, protein: 35, carbs: 50, fats: 27, keywords: ['sandwich', 'chicken', 'turkey'] },
  { name: 'Chicken wrap', serving: '1 wrap', calories: 420, protein: 28, carbs: 45, fats: 14, keywords: ['wrap', 'chicken', 'tortilla'] },
  { name: 'Veggie wrap', serving: '1 wrap', calories: 350, protein: 10, carbs: 50, fats: 12, keywords: ['wrap', 'vegetarian', 'tortilla'] },
  { name: 'Hot dog', serving: '1 hot dog', calories: 290, protein: 10, carbs: 24, fats: 17, keywords: ['sausage'] },
  { name: 'Salmon sushi roll', serving: '6 pieces', calories: 290, protein: 13, carbs: 42, fats: 7, keywords: ['sushi'] },
  { name: 'California roll', serving: '8 pieces', calories: 290, protein: 10, carbs: 42, fats: 7, keywords: ['sushi'] },
  { name: 'Poke bowl', serving: '1 bowl', calories: 520, protein: 35, carbs: 65, fats: 14, keywords: ['sushi', 'rice bowl', 'fish'] },
  { name: 'Burrito', serving: '1 large', calories: 650, protein: 30, carbs: 85, fats: 22, keywords: ['mexican', 'wrap'] },
  { name: 'Chicken burrito bowl', serving: '1 bowl', calories: 625, protein: 43, carbs: 68, fats: 21, keywords: ['burrito', 'mexican', 'rice bowl'] },
  { name: 'Beef taco', serving: '1 hard shell', calories: 170, protein: 9, carbs: 13, fats: 8, keywords: ['taco', 'mexican'] },
  { name: 'Chicken taco', serving: '1 soft shell', calories: 190, protein: 15, carbs: 18, fats: 7, keywords: ['taco', 'mexican'] },
  { name: 'Cheese quesadilla', serving: '1 quesadilla', calories: 500, protein: 20, carbs: 45, fats: 25, keywords: ['mexican', 'tortilla', 'cheese'] },
  { name: 'Nachos with cheese', serving: '1 serving', calories: 600, protein: 18, carbs: 60, fats: 32, keywords: ['mexican', 'chips'] },
  { name: 'Chicken fajitas', serving: '1 serving', calories: 480, protein: 35, carbs: 40, fats: 18, keywords: ['mexican', 'chicken'] },
  { name: 'Chicken Caesar salad', serving: '1 serving', calories: 470, protein: 35, carbs: 12, fats: 32, keywords: ['salad', 'chicken'] },
  { name: 'Caesar salad', serving: '1 bowl', calories: 440, protein: 8, carbs: 12, fats: 40, keywords: ['salad'] },
  { name: 'Greek salad', serving: '1 serving', calories: 230, protein: 8, carbs: 12, fats: 18, keywords: ['salad', 'feta'] },
  { name: 'Cobb salad', serving: '1 bowl', calories: 500, protein: 35, carbs: 15, fats: 33, keywords: ['salad', 'chicken', 'egg'] },
  { name: 'Grilled chicken salad', serving: '1 bowl', calories: 350, protein: 35, carbs: 12, fats: 18, keywords: ['salad', 'chicken'] },
  { name: 'Tuna salad', serving: '1 cup', calories: 380, protein: 25, carbs: 5, fats: 28, keywords: ['salad', 'tuna'] },
  { name: 'Quinoa salad', serving: '1 bowl', calories: 350, protein: 12, carbs: 45, fats: 14, keywords: ['salad', 'quinoa'] },
  { name: 'Buddha bowl', serving: '1 bowl', calories: 450, protein: 16, carbs: 55, fats: 18, keywords: ['bowl', 'veggie', 'grain bowl'] },
  { name: 'Chicken noodle soup', serving: '1 cup', calories: 62, protein: 4, carbs: 7, fats: 2, keywords: ['soup'] },
  { name: 'Tomato soup', serving: '1 cup', calories: 74, protein: 2, carbs: 15, fats: 2, keywords: ['soup'] },
  { name: 'Vegetable soup', serving: '1 cup', calories: 80, protein: 3, carbs: 14, fats: 2, keywords: ['soup'] },
  { name: 'Chicken tikka masala', serving: '1 bowl with rice', calories: 650, protein: 38, carbs: 65, fats: 28, keywords: ['indian', 'curry', 'chicken'] },
  { name: 'Butter chicken with rice', serving: '1 bowl', calories: 680, protein: 35, carbs: 60, fats: 34, keywords: ['indian', 'curry', 'chicken'] },
  { name: 'Lamb curry', serving: '1 bowl', calories: 550, protein: 32, carbs: 25, fats: 35, keywords: ['indian', 'curry'] },
  { name: 'Chicken biryani', serving: '1 plate', calories: 520, protein: 28, carbs: 68, fats: 14, keywords: ['indian', 'rice'] },
  { name: 'Pad Thai', serving: '1 plate', calories: 750, protein: 30, carbs: 90, fats: 30, keywords: ['thai', 'noodles', 'chicken'] },
  { name: 'Pasta with marinara', serving: '1 cup', calories: 280, protein: 10, carbs: 50, fats: 5, keywords: ['spaghetti', 'tomato sauce', 'pasta'] },
  { name: 'Spaghetti bolognese', serving: '1 plate', calories: 580, protein: 32, carbs: 70, fats: 20, keywords: ['pasta', 'spaghetti', 'meat sauce'] },
  { name: 'Mac and cheese', serving: '1 cup', calories: 310, protein: 13, carbs: 35, fats: 13, keywords: ['pasta', 'cheese'] },
  { name: 'Lasagna', serving: '1 piece', calories: 380, protein: 22, carbs: 35, fats: 17, keywords: ['pasta', 'beef'] },
  { name: 'Meatloaf', serving: '1 slice', calories: 270, protein: 20, carbs: 12, fats: 16, keywords: ['beef'] },
  { name: 'Chicken pot pie', serving: '1 piece', calories: 450, protein: 20, carbs: 40, fats: 23, keywords: ['pie', 'chicken'] },
  { name: 'Shepherd\'s pie', serving: '1 serving', calories: 400, protein: 24, carbs: 38, fats: 17, keywords: ['lamb', 'beef', 'potato'] },
  { name: 'Fish and chips', serving: '1 serving', calories: 700, protein: 35, carbs: 65, fats: 33, keywords: ['fish', 'fried'] },
  { name: 'Grilled salmon with vegetables', serving: '1 plate', calories: 450, protein: 35, carbs: 15, fats: 25, keywords: ['fish', 'salmon', 'dinner'] },
  { name: 'Chicken fried rice', serving: '1 cup', calories: 343, protein: 15, carbs: 45, fats: 11, keywords: ['rice', 'fried rice'] },
  { name: 'Egg fried rice', serving: '1 cup', calories: 343, protein: 9, carbs: 45, fats: 14, keywords: ['rice', 'egg', 'fried rice'] },
  { name: 'Vegetable fried rice', serving: '1 cup', calories: 320, protein: 8, carbs: 50, fats: 10, keywords: ['rice', 'fried rice'] },
  { name: 'Beef stir fry', serving: '1 plate', calories: 430, protein: 32, carbs: 45, fats: 14, keywords: ['stir fry', 'beef', 'vegetables'] },
  { name: 'Chicken stir fry', serving: '1 plate', calories: 400, protein: 32, carbs: 45, fats: 10, keywords: ['stir fry', 'chicken', 'vegetables'] },
  { name: 'Vegetable stir fry', serving: '1 plate', calories: 300, protein: 10, carbs: 45, fats: 10, keywords: ['stir fry', 'vegetables', 'veggie'] },

  // Snacks, desserts & sweets
  { name: 'Granola bar', serving: '1 bar', calories: 190, protein: 4, carbs: 29, fats: 7, keywords: ['snack', 'bar'] },
  { name: 'Rice cake with peanut butter', serving: '1 cake', calories: 135, protein: 4.5, carbs: 16, fats: 7, keywords: ['snack'] },
  { name: 'Popcorn, air-popped', serving: '3 cups', calories: 93, protein: 3, carbs: 19, fats: 1.1, keywords: ['snack'] },
  { name: 'Pretzels', serving: '28 g', calories: 108, protein: 2.6, carbs: 23, fats: 0.8, keywords: ['snack'] },
  { name: 'Chocolate chip cookie', serving: '1 cookie', calories: 150, protein: 2, carbs: 21, fats: 7, keywords: ['dessert', 'snack'] },
  { name: 'Brownie', serving: '1 piece', calories: 240, protein: 3, carbs: 35, fats: 10, keywords: ['dessert', 'chocolate'] },
  { name: 'Cheesecake', serving: '1 slice', calories: 400, protein: 8, carbs: 35, fats: 26, keywords: ['dessert', 'cake'] },
  { name: 'Apple pie', serving: '1 slice', calories: 300, protein: 3, carbs: 43, fats: 14, keywords: ['dessert', 'pie'] },
  { name: 'Dark chocolate', serving: '28 g', calories: 170, protein: 2, carbs: 13, fats: 12, keywords: ['dessert', 'snack', 'chocolate'] },
  { name: 'Milk chocolate', serving: '28 g', calories: 150, protein: 2, carbs: 17, fats: 8, keywords: ['dessert', 'snack', 'chocolate'] },
  { name: 'Vanilla ice cream', serving: '1/2 cup', calories: 137, protein: 2.3, carbs: 16, fats: 7.3, keywords: ['dessert', 'icecream'] },
  { name: 'Frozen yogurt', serving: '1/2 cup', calories: 110, protein: 3, carbs: 20, fats: 2, keywords: ['dessert', 'yogurt'] },
  { name: 'Popsicle', serving: '1 popsicle', calories: 45, protein: 0, carbs: 11, fats: 0, keywords: ['dessert', 'ice pop'] },
  { name: 'Pudding', serving: '1/2 cup', calories: 140, protein: 3, carbs: 23, fats: 4, keywords: ['dessert'] },

  // Drinks
  { name: 'Cola', serving: '1 can (330 ml)', calories: 139, protein: 0, carbs: 35, fats: 0, keywords: ['coke', 'soda', 'soft drink'] },
  { name: 'Diet cola', serving: '1 can (330 ml)', calories: 1, protein: 0, carbs: 0, fats: 0, keywords: ['coke zero', 'diet soda', 'soft drink'] },
  { name: 'Orange juice', serving: '1 cup (240 ml)', calories: 112, protein: 1.7, carbs: 26, fats: 0.5, keywords: ['juice'] },
  { name: 'Apple juice', serving: '1 cup (240 ml)', calories: 114, protein: 0.2, carbs: 28, fats: 0.3, keywords: ['juice'] },
  { name: 'Fruit smoothie', serving: '1 cup', calories: 130, protein: 2, carbs: 30, fats: 1, keywords: ['smoothie', 'drink', 'fruit'] },
  { name: 'Coffee, black', serving: '1 cup', calories: 2, protein: 0.3, carbs: 0, fats: 0, keywords: ['espresso', 'americano', 'cold brew'] },
  { name: 'Latte, whole milk', serving: '1 medium (350 ml)', calories: 190, protein: 10, carbs: 19, fats: 8, keywords: ['coffee'] },
  { name: 'Cappuccino', serving: '1 cup', calories: 120, protein: 6, carbs: 12, fats: 5, keywords: ['coffee'] },
  { name: 'Iced coffee with milk', serving: '1 cup (300 ml)', calories: 80, protein: 3, carbs: 10, fats: 2.5, keywords: ['coffee', 'iced latte'] },
  { name: 'Matcha latte', serving: '1 cup (300 ml)', calories: 150, protein: 6, carbs: 20, fats: 5, keywords: ['tea', 'green tea'] },
  { name: 'Chai latte', serving: '1 cup (300 ml)', calories: 190, protein: 7, carbs: 28, fats: 6, keywords: ['tea'] },
  { name: 'Green tea', serving: '1 cup', calories: 2, protein: 0, carbs: 0, fats: 0, keywords: ['tea'] },
  { name: 'Hot chocolate', serving: '1 cup (240 ml)', calories: 190, protein: 8, carbs: 27, fats: 6, keywords: ['cocoa', 'drink'] },
  { name: 'Energy drink', serving: '1 can (250 ml)', calories: 110, protein: 0, carbs: 28, fats: 0, keywords: ['soda', 'drink'] },
  { name: 'Sports drink', serving: '1 bottle (500 ml)', calories: 120, protein: 0, carbs: 32, fats: 0, keywords: ['gatorade', 'electrolyte', 'drink'] },
  { name: 'Beer', serving: '1 can (355 ml)', calories: 153, protein: 1.6, carbs: 13, fats: 0, keywords: ['alcohol'] },
  { name: 'Light beer', serving: '1 can (355 ml)', calories: 103, protein: 0.9, carbs: 6, fats: 0, keywords: ['alcohol'] },
  { name: 'Red wine', serving: '1 glass (150 ml)', calories: 125, protein: 0.1, carbs: 4, fats: 0, keywords: ['alcohol'] },
  { name: 'White wine', serving: '1 glass (150 ml)', calories: 121, protein: 0.1, carbs: 4, fats: 0, keywords: ['alcohol'] },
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
    const stem = token.length > 3 && token.endsWith('s') ? token.slice(0, -1) : token;
    const exact = words.some((word) => word === token || word === stem);
    const prefix = words.some((word) => word.startsWith(token) || word.startsWith(stem));
    if (exact) score += 80;
    else if (prefix) score += 50;
    else if (token.length >= 3 && (haystack.includes(token) || haystack.includes(stem))) score += 20;
    else return 0;
  }
  if (haystack.includes(query)) score += 60;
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
