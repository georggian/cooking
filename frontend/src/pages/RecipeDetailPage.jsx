import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Clock,
  Users,
  Flame,
  Heart,
  ArrowLeft,
  ChefHat,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RecipeDetailPage = () => {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});

  useEffect(() => {
    fetchRecipe();
    checkFavoriteStatus();
  }, [id]);

  const fetchRecipe = async () => {
    try {
      const response = await axios.get(`${API}/recipes/${id}`);
      setRecipe(response.data);
    } catch (error) {
      console.error("Error fetching recipe:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    try {
      const response = await axios.get(`${API}/favorites`);
      const favorites = response.data;
      setIsFavorite(favorites.some((fav) => fav.id === id));
    } catch (error) {
      console.error("Error checking favorite status:", error);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${id}`);
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        await axios.post(`${API}/favorites`, { recipe_id: id });
        setIsFavorite(true);
        toast.success("Added to favorites!");
      }
    } catch (error) {
      toast.error("Failed to update favorites");
    }
  };

  const toggleIngredient = (index) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const toggleStep = (index) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "easy":
        return "text-green-600 bg-green-50 border-green-200";
      case "medium":
        return "text-amber-600 bg-amber-50 border-amber-200";
      case "hard":
        return "text-red-600 bg-red-50 border-red-200";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <ChefHat className="w-8 h-8 text-primary" strokeWidth={1.5} />
          </div>
          <p className="text-muted-foreground">Loading recipe...</p>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-serif text-2xl font-semibold text-foreground mb-2">
            Recipe not found
          </h2>
          <Link to="/recipes">
            <Button variant="outline" className="mt-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to recipes
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalTime = recipe.prep_time + recipe.cook_time;

  return (
    <div className="min-h-screen bg-background grain-overlay">
      {/* Hero Image */}
      <div className="relative h-[40vh] md:h-[50vh] overflow-hidden">
        <img
          src={recipe.image_url}
          alt={recipe.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Back Button */}
        <Link
          to="/recipes"
          className="absolute top-4 left-4 md:top-6 md:left-6"
          data-testid="back-btn"
        >
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full bg-white/90 hover:bg-white shadow-lg"
          >
            <ArrowLeft className="w-4 h-4 mr-2" strokeWidth={1.5} />
            Back
          </Button>
        </Link>

        {/* Favorite Button */}
        <Button
          variant="secondary"
          size="icon"
          className="absolute top-4 right-4 md:top-6 md:right-6 rounded-full bg-white/90 hover:bg-white shadow-lg w-10 h-10"
          onClick={toggleFavorite}
          data-testid="favorite-detail-btn"
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
            strokeWidth={1.5}
          />
        </Button>

        {/* Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            <Badge
              className={`mb-3 text-white border-0 ${
                recipe.cuisine === "greek"
                  ? "cuisine-badge-greek"
                  : "cuisine-badge-italian"
              }`}
            >
              {recipe.cuisine === "greek" ? "Greek" : "Italian"}
            </Badge>
            <h1
              className="font-serif text-3xl md:text-5xl font-bold text-white max-w-3xl"
              data-testid="recipe-title"
            >
              {recipe.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-4 md:gap-6 mb-8 pb-8 border-b border-border">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-5 h-5" strokeWidth={1.5} />
            <div>
              <span className="font-medium text-foreground">{totalTime} min</span>
              <span className="text-sm ml-1">total</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="w-5 h-5" strokeWidth={1.5} />
            <div>
              <span className="font-medium text-foreground">
                {recipe.servings}
              </span>
              <span className="text-sm ml-1">servings</span>
            </div>
          </div>
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${getDifficultyColor(
              recipe.difficulty
            )}`}
          >
            <Flame className="w-4 h-4" strokeWidth={1.5} />
            <span className="capitalize font-medium text-sm">
              {recipe.difficulty}
            </span>
          </div>

          {/* Time Breakdown */}
          <div className="hidden md:flex items-center gap-4 ml-auto text-sm text-muted-foreground">
            <span>Prep: {recipe.prep_time} min</span>
            <span className="w-1 h-1 rounded-full bg-muted-foreground" />
            <span>Cook: {recipe.cook_time} min</span>
          </div>
        </div>

        {/* Description */}
        <p className="text-lg text-muted-foreground max-w-3xl mb-12">
          {recipe.description}
        </p>

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Ingredients - Sticky */}
          <div className="lg:col-span-1">
            <div className="sticky-panel bg-card rounded-2xl p-6 shadow-sm border border-border">
              <h2 className="font-serif text-2xl font-semibold text-foreground mb-6">
                Ingredients
              </h2>
              <ul className="space-y-3">
                {recipe.ingredients.map((ingredient, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3"
                    data-testid={`ingredient-${index}`}
                  >
                    <Checkbox
                      id={`ingredient-${index}`}
                      checked={checkedIngredients[index] || false}
                      onCheckedChange={() => toggleIngredient(index)}
                      className="mt-0.5"
                    />
                    <label
                      htmlFor={`ingredient-${index}`}
                      className={`text-sm cursor-pointer transition-colors ${
                        checkedIngredients[index]
                          ? "text-muted-foreground line-through"
                          : "text-foreground"
                      }`}
                    >
                      {ingredient}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Instructions */}
          <div className="lg:col-span-2">
            <h2 className="font-serif text-2xl font-semibold text-foreground mb-8">
              Instructions
            </h2>
            <ol className="space-y-8">
              {recipe.instructions.map((instruction, index) => (
                <li
                  key={index}
                  className={`flex gap-6 group cursor-pointer transition-opacity ${
                    completedSteps[index] ? "opacity-50" : ""
                  }`}
                  onClick={() => toggleStep(index)}
                  data-testid={`instruction-${index}`}
                >
                  <div className="flex-shrink-0 relative">
                    <span className="step-number">{index + 1}</span>
                    {completedSteps[index] && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                          <Check className="w-5 h-5 text-green-600" strokeWidth={2} />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="pt-2">
                    <p
                      className={`text-foreground leading-relaxed ${
                        completedSteps[index] ? "line-through" : ""
                      }`}
                    >
                      {instruction}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-border">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-4">
              Tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {recipe.tags.map((tag, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="rounded-full px-4 py-1"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecipeDetailPage;
