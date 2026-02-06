import { Link } from "react-router-dom";
import { Clock, Users, Heart, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const RecipeCard = ({ recipe, variant = "default", onFavoriteChange }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    checkFavoriteStatus();
  }, [recipe.id]);

  const checkFavoriteStatus = async () => {
    try {
      const response = await axios.get(`${API}/favorites`);
      const favorites = response.data;
      setIsFavorite(favorites.some((fav) => fav.id === recipe.id));
    } catch (error) {
      console.error("Error checking favorite status:", error);
    }
  };

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsAnimating(true);

    try {
      if (isFavorite) {
        await axios.delete(`${API}/favorites/${recipe.id}`);
        setIsFavorite(false);
        toast.success("Removed from favorites");
      } else {
        await axios.post(`${API}/favorites`, { recipe_id: recipe.id });
        setIsFavorite(true);
        toast.success("Added to favorites!");
      }
      if (onFavoriteChange) onFavoriteChange();
    } catch (error) {
      toast.error("Failed to update favorites");
    }

    setTimeout(() => setIsAnimating(false), 300);
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "easy":
        return "text-green-600 bg-green-50";
      case "medium":
        return "text-amber-600 bg-amber-50";
      case "hard":
        return "text-red-600 bg-red-50";
      default:
        return "text-muted-foreground bg-muted";
    }
  };

  const totalTime = recipe.prep_time + recipe.cook_time;

  const isWide = variant === "wide";
  const isTall = variant === "tall";

  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className={`recipe-card group block bg-card rounded-2xl overflow-hidden border-0 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${
        isWide ? "bento-item-wide" : ""
      } ${isTall ? "bento-item-tall" : ""}`}
      data-testid={`recipe-card-${recipe.id}`}
    >
      {/* Image Container */}
      <div
        className={`image-zoom relative ${
          isTall ? "h-64 md:h-80" : isWide ? "h-48 md:h-56" : "h-48"
        }`}
      >
        <img
          src={recipe.image_url}
          alt={recipe.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Cuisine Badge */}
        <Badge
          className={`absolute top-3 left-3 text-xs font-medium text-white border-0 ${
            recipe.cuisine === "greek"
              ? "cuisine-badge-greek"
              : "cuisine-badge-italian"
          }`}
          data-testid={`cuisine-badge-${recipe.cuisine}`}
        >
          {recipe.cuisine === "greek" ? "Greek" : "Italian"}
        </Badge>

        {/* Favorite Button */}
        <Button
          variant="ghost"
          size="icon"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-md ${
            isAnimating ? "heart-pulse" : ""
          }`}
          onClick={toggleFavorite}
          data-testid={`favorite-btn-${recipe.id}`}
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isFavorite ? "fill-red-500 text-red-500" : "text-gray-600"
            }`}
            strokeWidth={1.5}
          />
        </Button>
      </div>

      {/* Content */}
      <div className={`p-4 ${isTall ? "md:p-5" : ""}`}>
        <h3
          className={`font-serif font-semibold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors ${
            isWide || isTall ? "text-xl md:text-2xl" : "text-lg"
          }`}
        >
          {recipe.title}
        </h3>

        <p
          className={`text-muted-foreground text-sm line-clamp-2 mb-4 ${
            isTall ? "md:line-clamp-3" : ""
          }`}
        >
          {recipe.description}
        </p>

        {/* Meta Info */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" strokeWidth={1.5} />
            <span>{totalTime} min</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" strokeWidth={1.5} />
            <span>{recipe.servings}</span>
          </div>
          <div
            className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${getDifficultyColor(
              recipe.difficulty
            )}`}
          >
            <Flame className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="capitalize text-xs font-medium">
              {recipe.difficulty}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default RecipeCard;
