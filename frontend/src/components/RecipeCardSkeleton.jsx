const RecipeCardSkeleton = ({ variant = "default" }) => {
  const isWide = variant === "wide";
  const isTall = variant === "tall";

  return (
    <div
      className={`bg-card rounded-2xl overflow-hidden ${
        isWide ? "bento-item-wide" : ""
      } ${isTall ? "bento-item-tall" : ""}`}
    >
      <div
        className={`skeleton ${
          isTall ? "h-64 md:h-80" : isWide ? "h-48 md:h-56" : "h-48"
        }`}
      />
      <div className="p-4">
        <div className="skeleton h-6 w-3/4 rounded mb-2" />
        <div className="skeleton h-4 w-full rounded mb-1" />
        <div className="skeleton h-4 w-2/3 rounded mb-4" />
        <div className="flex gap-4">
          <div className="skeleton h-5 w-16 rounded" />
          <div className="skeleton h-5 w-12 rounded" />
          <div className="skeleton h-5 w-14 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default RecipeCardSkeleton;
