import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import RecipeCard from "@/components/RecipeCard";
import SearchBar from "@/components/SearchBar";
import FilterBar from "@/components/FilterBar";
import RecipeCardSkeleton from "@/components/RecipeCardSkeleton";
import { UtensilsCrossed } from "lucide-react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RecipesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const filters = {
    cuisine: searchParams.get("cuisine") || "",
    difficulty: searchParams.get("difficulty") || "",
  };

  useEffect(() => {
    fetchRecipes();
  }, [searchParams, searchQuery]);

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.cuisine) params.append("cuisine", filters.cuisine);
      if (filters.difficulty) params.append("difficulty", filters.difficulty);
      if (searchQuery) params.append("search", searchQuery);

      const response = await axios.get(`${API}/recipes?${params.toString()}`);
      setRecipes(response.data);
    } catch (error) {
      console.error("Error fetching recipes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setSearchParams({});
    setSearchQuery("");
  };

  const getPageTitle = () => {
    if (filters.cuisine === "greek") return "Greek Recipes";
    if (filters.cuisine === "italian") return "Italian Recipes";
    return "All Recipes";
  };

  // Assign variants to create bento grid effect
  const getVariant = (index) => {
    const pattern = [
      "wide",
      "default",
      "default",
      "tall",
      "default",
      "default",
      "default",
      "wide",
    ];
    return pattern[index % pattern.length];
  };

  return (
    <div className="min-h-screen bg-background grain-overlay">
      {/* Header Section */}
      <section className="py-12 md:py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6">
            <div>
              <span className="font-accent text-xl text-primary">
                Browse Collection
              </span>
              <h1
                className="font-serif text-4xl md:text-5xl font-bold text-foreground mt-2"
                data-testid="page-title"
              >
                {getPageTitle()}
              </h1>
              <p className="text-muted-foreground mt-2">
                {loading
                  ? "Loading..."
                  : `${recipes.length} recipe${
                      recipes.length !== 1 ? "s" : ""
                    } found`}
              </p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search by name or description..."
              />
              <FilterBar
                filters={filters}
                onFilterChange={handleFilterChange}
                onClearFilters={handleClearFilters}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Recipes Grid */}
      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="bento-grid">
              {[...Array(8)].map((_, i) => (
                <RecipeCardSkeleton key={i} variant={getVariant(i)} />
              ))}
            </div>
          ) : recipes.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                <UtensilsCrossed
                  className="w-10 h-10 text-muted-foreground"
                  strokeWidth={1.5}
                />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                No recipes found
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your search or filters to find what you're looking
                for.
              </p>
            </div>
          ) : (
            <div className="bento-grid" data-testid="recipes-grid">
              {recipes.map((recipe, index) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  variant={getVariant(index)}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default RecipesPage;
