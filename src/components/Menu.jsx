// Bugs Filed:
// 1. Only the first Entrees category should be displayed - Signature Entrees and Pick Your Own Entrees are for menu organization purposes only
// 2. Switching menus feels slow/broken

// Tasks
// Debug & talk about the issues and how you would resolve them - no need to code
// In future menus may have thousands of items, how would you optimize the speed of this component? Could the rendering be optimized?

// Notes
// Intentionally no error handling for simplicity

import { useState, useEffect } from "react";

// Imagine e.g. an AI service that takes a menu item and returns dietary info
import { getDietaryPrediction } from "../services/dietaryPrediction";

export default function Menu({ menus, menuItems }) {
  const [activeMenuId, setActiveMenuId] = useState(menus[0]?.id || null);
  const [categoriesWithMenuItems, setCategoriesWithMenuItems] = useState([]);

  useEffect(() => {
    async function getMenuData(activeMenuId) {
      const categoriesWithMenuItems = menus
        .map((menu) =>
          menu.menu_categories.map((category) => {
            if (category.restaurant_menu_id === Number(activeMenuId)) {
              const itemsInCategory = menuItems.filter((item) => {
                return item.menu_category_id === category.id;
              });

              return {
                ...category,
                items: itemsInCategory,
              };
            }

            return null;
          })
        )
        .flat()
        .filter(Boolean);

      setCategoriesWithMenuItems(categoriesWithMenuItems);
    }

    getMenuData(activeMenuId);
  }, [activeMenuId]);

  async function getDietary(item, categoryId) {
    const dietaryInfo = await getDietaryPrediction(item);

    setCategoriesWithMenuItems((prev) =>
      prev.map((category) => {
        if (category.id === categoryId) {
          return {
            ...category,
            items: category.items.map((menuItem) =>
              menuItem.id === item.id
                ? { ...menuItem, ...dietaryInfo }
                : menuItem
            ),
          };
        }

        return category;
      })
    );
  }

  if (!categoriesWithMenuItems?.length) return null;

  return (
    <div className="menu">
      <div className="menu-section">
        {categoriesWithMenuItems.map((category) => (
          <div key={category.id}>
            <h4>{category.name}</h4>

            <div className="menu-item-grid">
              {category.items.map((item) => (
                <div className="menu-item" key={item.id}>
                  <p>{item.name}</p>

                  {getDietary(item, category.id) && (
                    <div>
                      {item.isVegetarian && <small>VG 🌱</small>}
                      {item.isVegan && <small>V 🌿</small>}
                      {item.isGlutenFree && <small>GF 🌾</small>}
                    </div>
                  )}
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
          {categoriesWithMenuItems.map((category) => (
            <li key={category.id}>{category.name}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
