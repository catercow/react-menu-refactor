import { useEffect, useState } from "react";

import { getDietaryPrediction } from "../services/dietaryPrediction";

export default function Menu({ menus, menuItems }) {
  const [activeMenuId, setActiveMenuId] = useState(menus[0]?.id || null);
  const [categoriesByMenuId, setCategoriesByMenuId] = useState({});
  const [menuItemsByCategoryId, setMenuItemsByCategoryId] = useState({});
  const [dietaryPredictionsByMenuItemId, setDietaryPredictionsByMenuItemId] =
    useState({});

  useEffect(() => {
    async function fetchDietaryPredictions() {
      for (let item of menuItems) {
        const dietaryInfo = await getDietaryPrediction(item);

        setDietaryPredictionsByMenuItemId((prev) => ({
          ...prev,
          [item.id]: dietaryInfo,
        }));
      }
    }

    fetchDietaryPredictions();
  }, []);

  useEffect(() => {
    let parentCategoryMap = {};

    const categoriesByMenuId = menus.reduce((acc, menu) => {
      acc[menu.id] = menu.menu_categories
        .map((category) => {
          if (category.parent_id) {
            parentCategoryMap[category.id] = category.parent_id;
            return null;
          } else {
            return category;
          }
        })
        .filter(Boolean);

      return acc;
    }, {});

    const menuItemsByCategoryId = menuItems.reduce((acc, item) => {
      const categoryId =
        parentCategoryMap[item.menu_category_id] || item.menu_category_id;
      if (!acc[categoryId]) {
        acc[categoryId] = [];
      }
      acc[categoryId].push(item);
      return acc;
    }, {});

    setCategoriesByMenuId(categoriesByMenuId);

    setMenuItemsByCategoryId(menuItemsByCategoryId);
  }, []);

  return (
    <div className="menu">
      <div className="menu-section">
        {categoriesByMenuId[activeMenuId]?.map((category) => (
          <div key={category.id}>
            <h4>{category.name}</h4>

            <div className="menu-item-grid">
              {menuItemsByCategoryId[category.id]?.map((item) => (
                <div className="menu-item" key={item.id}>
                  <p>{item.name}</p>

                  <div>
                    {dietaryPredictionsByMenuItemId[item.id]?.isVegetarian && (
                      <small>VG 🌱</small>
                    )}
                    {dietaryPredictionsByMenuItemId[item.id]?.isVegan && (
                      <small>V 🌿</small>
                    )}
                    {dietaryPredictionsByMenuItemId[item.id]?.isGlutenFree && (
                      <small>GF 🌾</small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div>
        <select onChange={(e) => setActiveMenuId(e.target.value)}>
          {menus.map((menu) => (
            <option key={menu.id} value={menu.id}>
              {menu.name}
            </option>
          ))}
        </select>

        <ul className="menu-categories">
          {categoriesByMenuId[activeMenuId]?.map((category) => (
            <li key={category.id}>{category.name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// const categoriesWithMenuItems = activeMenuCategories.reduce(
//   (acc, category) => {
//     let menuCategory = category;

//     if (category.parent_id) {
//       menuCategory = activeMenuCategories.find(
//         (cat) => cat.id === category.parent_id
//       );
//     }

//     const itemsInCategory = menuItems.filter((item) => {
//       return item.menu_category_id === category.id;
//     });

//     if (acc.find((cat) => cat.id === menuCategory.id)) {
//       acc
//         .find((cat) => cat.id === menuCategory.id)
//         .items.push(...itemsInCategory);
//     } else {
//       acc.push({
//         ...menuCategory,
//         items: itemsInCategory,
//       });
//     }

//     return acc;
//   },
//   []
// );
