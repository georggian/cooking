import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChefHat, Utensils, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import RecipeCard from "@/components/RecipeCard";
import CategoryCard from "@/components/CategoryCard";
import RecipeCardSkeleton from "@/components/RecipeCardSkeleton";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const HomePage = () => {
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [recipeCounts, setRecipeCounts] = useState({ greek: 0, italian: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [allRecipes, greekRecipes, italianRecipes] = await Promise.all([
        axios.get(`${API}/recipes`),
        axios.get(`${API}/recipes?cuisine=greek`),
        axios.get(`${API}/recipes?cuisine=italian`),
      ]);

      // Get featured recipes (mix of both cuisines)
      const recipes = allRecipes.data;
      const featured = recipes.slice(0, 6);
      setFeaturedRecipes(featured);

      setRecipeCounts({
        greek: greekRecipes.data.length,
        italian: italianRecipes.data.length,
      });
    } catch (error) {
      console.error("Error fetching recipes:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grain-overlay">
      {/* Hero Section */}
      <section className="hero-gradient min-h-[85vh] flex items-center relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left - Content */}
            <div className="space-y-6 md:space-y-8">
              <span className="font-accent text-2xl md:text-3xl text-primary">
                Mediterranean Flavors
              </span>
              <h1
                className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground tracking-tight leading-none"
                data-testid="hero-title"
              >
                Discover the Taste of{" "}
                <span className="text-primary">Greece</span> &{" "}
                <span className="text-accent">Italy</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
                Explore authentic recipes from the heart of the Mediterranean.
                From rustic Greek tavernas to Italian nonnas' kitchens.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link to="/recipes" data-testid="explore-recipes-btn">
                  <Button
                    size="lg"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-6 text-base font-medium shadow-lg hover:scale-105 transition-transform"
                  >
                    Explore Recipes
                    <ArrowRight className="ml-2 w-5 h-5" strokeWidth={1.5} />
                  </Button>
                </Link>
                <Link to="/favorites" data-testid="my-favorites-btn">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-full px-8 py-6 text-base font-medium border-2"
                  >
                    My Favorites
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right - Hero Image */}
            <div className="relative hidden lg:block">
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <img
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
                  alt="Mediterranean cuisine"
                  className="w-full h-full object-cover rounded-[2rem] shadow-2xl"
                />
                {/* Floating Cards */}
                <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 animate-fade-in animation-delay-200">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <ChefHat className="w-6 h-6 text-primary" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">12+ Recipes</p>
                      <p className="text-sm text-muted-foreground">Hand-picked</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 bg-white rounded-2xl shadow-xl p-4 animate-fade-in animation-delay-300">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center">
                      <Utensils className="w-6 h-6 text-accent" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">2 Cuisines</p>
                      <p className="text-sm text-muted-foreground">Greek & Italian</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cuisine Categories */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="font-accent text-xl text-primary">Choose Your Journey</span>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mt-2">
              Explore by Cuisine
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            <CategoryCard
              cuisine="greek"
              image="https://images.unsplash.com/photo-1583072586998-42e23c7c8c73?w=800"
              recipeCount={recipeCounts.greek}
            />
            <CategoryCard
              cuisine="italian"
              image="https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=800"
              recipeCount={recipeCounts.italian}
            />
          </div>
        </div>
      </section>

      {/* Featured Recipes */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
            <div>
              <span className="font-accent text-xl text-primary">From Our Kitchen</span>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mt-2">
                Featured Recipes
              </h2>
            </div>
            <Link to="/recipes" data-testid="view-all-recipes-link">
              <Button variant="ghost" className="group text-muted-foreground hover:text-foreground">
                View all recipes
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="bento-grid">
              <RecipeCardSkeleton variant="wide" />
              <RecipeCardSkeleton />
              <RecipeCardSkeleton />
              <RecipeCardSkeleton variant="tall" />
              <RecipeCardSkeleton />
              <RecipeCardSkeleton />
            </div>
          ) : (
            <div className="bento-grid">
              {featuredRecipes.map((recipe, index) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  variant={
                    index === 0 ? "wide" : index === 3 ? "tall" : "default"
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: ChefHat,
                title: "Authentic Recipes",
                description:
                  "Traditional recipes passed down through generations, from Greek yiayias and Italian nonnas.",
              },
              {
                icon: Utensils,
                title: "Step-by-Step",
                description:
                  "Clear, detailed instructions make it easy to recreate restaurant-quality dishes at home.",
              },
              {
                icon: Flame,
                title: "All Skill Levels",
                description:
                  "From quick weeknight dinners to impressive weekend feasts, find recipes for every occasion.",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="text-center p-6 rounded-2xl hover:bg-muted/50 transition-colors"
                data-testid={`feature-${index}`}
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-primary" strokeWidth={1.5} />
                </div>
                <h3 className="font-serif text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-accent text-accent-foreground py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <ChefHat className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <span className="font-serif text-xl font-semibold">CucinaMed</span>
            </div>
            <p className="text-accent-foreground/70 text-sm">
              © 2025 CucinaMed. Made with love for Mediterranean cuisine.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
