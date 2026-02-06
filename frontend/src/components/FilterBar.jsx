import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

const FilterBar = ({ filters, onFilterChange, onClearFilters }) => {
  const hasFilters = filters.cuisine || filters.difficulty;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Cuisine Filter */}
      <Select
        value={filters.cuisine || "all"}
        onValueChange={(value) =>
          onFilterChange("cuisine", value === "all" ? "" : value)
        }
      >
        <SelectTrigger
          className="w-[140px] rounded-full"
          data-testid="cuisine-filter"
        >
          <SelectValue placeholder="Cuisine" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Cuisines</SelectItem>
          <SelectItem value="greek">Greek</SelectItem>
          <SelectItem value="italian">Italian</SelectItem>
        </SelectContent>
      </Select>

      {/* Difficulty Filter */}
      <Select
        value={filters.difficulty || "all"}
        onValueChange={(value) =>
          onFilterChange("difficulty", value === "all" ? "" : value)
        }
      >
        <SelectTrigger
          className="w-[140px] rounded-full"
          data-testid="difficulty-filter"
        >
          <SelectValue placeholder="Difficulty" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Levels</SelectItem>
          <SelectItem value="easy">Easy</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="hard">Hard</SelectItem>
        </SelectContent>
      </Select>

      {/* Clear Filters */}
      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearFilters}
          className="rounded-full text-muted-foreground hover:text-foreground"
          data-testid="clear-filters-btn"
        >
          <X className="w-4 h-4 mr-1" />
          Clear
        </Button>
      )}
    </div>
  );
};

export default FilterBar;
