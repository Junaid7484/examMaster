import CategoriesHero from "../components/categories/CategoriesHero";
import CategoryStats from "../components/categories/CategoryStats";
import CategoryGrid from "../components/categories/CategoryGrid";
import CategoriesCTA from "../components/categories/CategoriesCTA";

import { categories } from "../data/homeData";

const Categories = () => {
  const categoryList = Array.isArray(categories) ? categories : [];

  return (
    <>
      <CategoriesHero />

      <CategoryStats categories={categoryList} />

      <CategoryGrid categories={categoryList} />

      <CategoriesCTA />
    </>
  );
};

export default Categories;
