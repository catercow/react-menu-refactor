import { useEffect, useState } from "react";

import Menu from "./components/Menu";

import "./App.css";

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [brand, setBrand] = useState("");
  const [menus, setMenus] = useState([]);
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    async function fetchData() {
      const brand = await fetch(
        "https://www.catercow.com/cpi/v2/public/kitchens/8459-cali-caters/brand"
      ).then((res) => res.json());

      setBrand(brand);

      const menus = await fetch(
        "https://www.catercow.com/cpi/v2/public/kitchens/8459-cali-caters/restaurant_menus"
      ).then((res) => res.json());

      setMenus(menus.sort((a, b) => a.name.localeCompare(b.name)).reverse());

      const { records: menuItems } = await fetch(
        "https://www.catercow.com/cpi/v2/public/kitchens/8459-cali-caters/menu_items"
      ).then((res) => res.json());

      setMenuItems(menuItems);

      setIsLoading(false);
    }

    fetchData();
  }, []);

  if (isLoading) {
    return <h4>Loading menu data...</h4>;
  }

  return (
    <div>
      <h1>{brand.name}</h1>

      <Menu menus={menus} menuItems={menuItems} />
    </div>
  );
}

export default App;
