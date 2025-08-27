export async function getDietaryPrediction(menuItem) {
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 100));

  const { id, vegetarian, vegan, gluten_free } = menuItem;

  return {
    id,
    isVegetarian: vegetarian,
    isVegan: vegan,
    isGlutenFree: gluten_free,
  };
}
