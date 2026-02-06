import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const SearchBar = ({ value, onChange, placeholder = "Search recipes..." }) => {
  return (
    <div className="relative w-full max-w-xl">
      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"
        strokeWidth={1.5}
      />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="search-input pl-12 pr-10 py-6 rounded-full border-2 border-muted bg-background text-base focus:border-primary transition-colors"
        data-testid="search-input"
      />
      {value && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full"
          onClick={() => onChange("")}
          data-testid="search-clear-btn"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </Button>
      )}
    </div>
  );
};

export default SearchBar;
