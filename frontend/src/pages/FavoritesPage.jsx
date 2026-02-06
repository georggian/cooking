import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import RecipeCard from "@/components/RecipeCard";
import RecipeCardSkeleton from "@/components/RecipeCardSkeleton";
import { Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const FavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await axios.get(`${API}/favorites`);
      setFavorites(response.data);
    } catch (error) {
      console.error("Error fetching favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFavoriteChange = () => {
    fetchFavorites();
  };

  return (
    <div className="min-h-screen bg-background grain-overlay">
      {/* Header Section */}
      <section className="py-12 md:py-16 border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
              <Heart
                className="w-6 h-6 text-red-500 fill-red-500"
                strokeWidth={1.5}
              />
            </div>
            <div>
              <span className="font-accent text-xl text-primary">
                Your Collection
              </span>
              <h1
                className="font-serif text-4xl md:text-5xl font-bold text-foreground"
                data-testid="favorites-title"
              >
                My Favorites
              </h1>
            </div>
          </div>
          <p className="text-muted-foreground mt-4 max-w-xl">
            {loading
              ? "Loading..."
              : favorites.length > 0
              ? `You have ${favorites.length} saved recipe${
                  favorites.length !== 1 ? "s" : ""
                }. Happy cooking!`
              : "Start exploring and save your favorite recipes here."}
          </p>
        </div>
      </section>

      {/* Favorites Grid */}
      <section className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <RecipeCardSkeleton key={i} />
              ))}
            </div>
          ) : favorites.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                <Heart
                  className="w-12 h-12 text-muted-foreground"
                  strokeWidth={1.5}
                />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-foreground mb-2">
                No favorites yet
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto mb-8">
                Explore our collection of Greek and Italian recipes and tap the
                heart icon to save your favorites.
              </p>
              <Link to="/recipes" data-testid="browse-recipes-btn">
                <Button
                  size="lg"
                  className="rounded-full bg-primary hover:bg-primary/90"
                >
                  Browse Recipes
                  <ArrowRight className="ml-2 w-5 h-5" strokeWidth={1.5} />
                </Button>
              </Link>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              data-testid="favorites-grid"
            >
              {favorites.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  onFavoriteChange={handleFavoriteChange}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default FavoritesPage;
