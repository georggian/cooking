import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const CategoryCard = ({ cuisine, image, recipeCount }) => {
  const cuisineData = {
    greek: {
      name: "Greek Cuisine",
      description: "Fresh Mediterranean flavors",
      accent: "Aegean Sea • Olive Oil • Feta",
    },
    italian: {
      name: "Italian Cuisine",
      description: "Classic comfort & passion",
      accent: "Pasta • Tomatoes • Basil",
    },
  };

  const data = cuisineData[cuisine];

  return (
    <Link
      to={`/recipes?cuisine=${cuisine}`}
      className="category-card group relative h-72 md:h-80 overflow-hidden rounded-2xl cursor-pointer"
      data-testid={`category-card-${cuisine}`}
    >
      {/* Background Image */}
      <img
        src={image}
        alt={data.name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* Overlay */}
      <div className="category-overlay absolute inset-0" />

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <span className="font-accent text-lg md:text-xl text-white/80">
          {data.accent}
        </span>
        <h3 className="font-serif text-2xl md:text-3xl font-semibold mt-1 mb-2">
          {data.name}
        </h3>
        <p className="text-white/80 text-sm mb-3">{data.description}</p>

        <div className="flex items-center justify-between">
          <span className="text-sm text-white/70">
            {recipeCount} recipes
          </span>
          <div className="flex items-center gap-2 text-sm font-medium group-hover:gap-3 transition-all">
            <span>Explore</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CategoryCard;
