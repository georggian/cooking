from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class Recipe(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    cuisine: str  # "greek" or "italian"
    difficulty: str  # "easy", "medium", "hard"
    prep_time: int  # minutes
    cook_time: int  # minutes
    servings: int
    image_url: str
    ingredients: List[str]
    instructions: List[str]
    tags: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class RecipeCreate(BaseModel):
    title: str
    description: str
    cuisine: str
    difficulty: str
    prep_time: int
    cook_time: int
    servings: int
    image_url: str
    ingredients: List[str]
    instructions: List[str]
    tags: List[str] = []


class FavoriteCreate(BaseModel):
    recipe_id: str


class Favorite(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    recipe_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# Seed data
SEED_RECIPES = [
    {
        "title": "Classic Greek Moussaka",
        "description": "Layers of eggplant, spiced meat sauce, and creamy béchamel, baked to golden perfection. A beloved Greek comfort food.",
        "cuisine": "greek",
        "difficulty": "hard",
        "prep_time": 45,
        "cook_time": 60,
        "servings": 8,
        "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=800",
        "ingredients": [
            "3 large eggplants, sliced",
            "1 lb ground lamb or beef",
            "1 onion, diced",
            "3 cloves garlic, minced",
            "1 can crushed tomatoes",
            "1/2 cup red wine",
            "1 tsp cinnamon",
            "1/4 tsp nutmeg",
            "4 tbsp butter",
            "4 tbsp flour",
            "2 cups milk",
            "1 egg yolk",
            "1/2 cup parmesan cheese"
        ],
        "instructions": [
            "Salt eggplant slices and let sit for 30 minutes. Rinse and pat dry.",
            "Brush eggplant with olive oil and grill or bake until soft.",
            "Brown the meat with onion and garlic. Add tomatoes, wine, and spices. Simmer 20 minutes.",
            "Make béchamel: melt butter, whisk in flour, gradually add milk. Cook until thick.",
            "Remove from heat, stir in egg yolk and cheese.",
            "Layer eggplant, meat sauce, eggplant, then top with béchamel.",
            "Bake at 375°F for 45 minutes until golden."
        ],
        "tags": ["comfort food", "casserole", "traditional"]
    },
    {
        "title": "Authentic Greek Salad",
        "description": "Fresh tomatoes, cucumbers, red onion, olives, and feta cheese dressed with olive oil and oregano.",
        "cuisine": "greek",
        "difficulty": "easy",
        "prep_time": 15,
        "cook_time": 0,
        "servings": 4,
        "image_url": "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800",
        "ingredients": [
            "4 ripe tomatoes, cut into wedges",
            "1 cucumber, sliced",
            "1 red onion, thinly sliced",
            "1 cup Kalamata olives",
            "200g feta cheese, in one block",
            "1/4 cup extra virgin olive oil",
            "1 tbsp red wine vinegar",
            "1 tsp dried oregano",
            "Salt and pepper to taste"
        ],
        "instructions": [
            "Cut tomatoes into wedges and place in a large bowl.",
            "Add sliced cucumber and red onion rings.",
            "Scatter olives over the vegetables.",
            "Place the block of feta on top.",
            "Drizzle with olive oil and vinegar.",
            "Sprinkle with oregano, salt, and pepper.",
            "Serve immediately without tossing."
        ],
        "tags": ["salad", "fresh", "healthy", "vegetarian"]
    },
    {
        "title": "Spanakopita (Spinach Pie)",
        "description": "Crispy phyllo pastry filled with spinach, feta cheese, and fresh herbs. A classic Greek appetizer.",
        "cuisine": "greek",
        "difficulty": "medium",
        "prep_time": 30,
        "cook_time": 45,
        "servings": 12,
        "image_url": "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800",
        "ingredients": [
            "1 lb fresh spinach, chopped",
            "1 bunch green onions, sliced",
            "1/2 cup fresh dill, chopped",
            "200g feta cheese, crumbled",
            "2 eggs, beaten",
            "1/4 cup olive oil",
            "1 package phyllo dough",
            "1/2 cup melted butter",
            "Salt and pepper"
        ],
        "instructions": [
            "Sauté spinach until wilted. Drain excess liquid and let cool.",
            "Mix spinach with green onions, dill, feta, eggs, and olive oil.",
            "Season with salt and pepper.",
            "Brush a baking dish with butter. Layer 8 sheets of phyllo, brushing each with butter.",
            "Spread the spinach filling evenly.",
            "Top with 8 more phyllo sheets, brushing each with butter.",
            "Score the top into squares. Bake at 350°F for 45 minutes until golden."
        ],
        "tags": ["appetizer", "vegetarian", "phyllo", "traditional"]
    },
    {
        "title": "Souvlaki with Tzatziki",
        "description": "Tender marinated pork skewers grilled to perfection, served with creamy cucumber yogurt sauce.",
        "cuisine": "greek",
        "difficulty": "easy",
        "prep_time": 20,
        "cook_time": 15,
        "servings": 4,
        "image_url": "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=800",
        "ingredients": [
            "1.5 lbs pork shoulder, cubed",
            "1/4 cup olive oil",
            "Juice of 2 lemons",
            "4 cloves garlic, minced",
            "2 tsp dried oregano",
            "1 cup Greek yogurt",
            "1 cucumber, grated",
            "2 cloves garlic, minced",
            "1 tbsp olive oil",
            "Fresh dill",
            "Pita bread for serving"
        ],
        "instructions": [
            "Marinate pork in olive oil, lemon juice, garlic, and oregano for at least 2 hours.",
            "For tzatziki: strain grated cucumber, mix with yogurt, garlic, olive oil, and dill.",
            "Thread marinated pork onto skewers.",
            "Grill over high heat for 10-15 minutes, turning regularly.",
            "Serve with warm pita bread and tzatziki sauce."
        ],
        "tags": ["grilled", "meat", "street food"]
    },
    {
        "title": "Spaghetti Carbonara",
        "description": "Creamy Roman pasta with crispy guanciale, pecorino cheese, and silky egg sauce. No cream needed!",
        "cuisine": "italian",
        "difficulty": "medium",
        "prep_time": 10,
        "cook_time": 20,
        "servings": 4,
        "image_url": "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800",
        "ingredients": [
            "400g spaghetti",
            "200g guanciale or pancetta, cubed",
            "4 egg yolks",
            "1 whole egg",
            "1 cup pecorino romano, grated",
            "Black pepper, freshly ground",
            "Salt for pasta water"
        ],
        "instructions": [
            "Cook spaghetti in well-salted water until al dente. Reserve 1 cup pasta water.",
            "While pasta cooks, fry guanciale until crispy. Remove from heat.",
            "Whisk egg yolks, whole egg, and most of the pecorino together.",
            "Add hot pasta to the guanciale pan (off heat).",
            "Quickly pour egg mixture over pasta, tossing constantly.",
            "Add pasta water as needed to create a creamy sauce.",
            "Season with black pepper and remaining pecorino. Serve immediately."
        ],
        "tags": ["pasta", "roman", "classic", "quick"]
    },
    {
        "title": "Margherita Pizza",
        "description": "The classic Neapolitan pizza with San Marzano tomatoes, fresh mozzarella, and basil.",
        "cuisine": "italian",
        "difficulty": "medium",
        "prep_time": 120,
        "cook_time": 15,
        "servings": 2,
        "image_url": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800",
        "ingredients": [
            "500g bread flour",
            "1 tsp active dry yeast",
            "1.5 cups warm water",
            "1 tsp salt",
            "1 tsp sugar",
            "1 can San Marzano tomatoes, crushed",
            "250g fresh mozzarella",
            "Fresh basil leaves",
            "Extra virgin olive oil",
            "Sea salt"
        ],
        "instructions": [
            "Mix flour, yeast, water, salt, and sugar. Knead for 10 minutes.",
            "Let dough rise for 1-2 hours until doubled.",
            "Divide dough in half. Stretch each into a 12-inch circle.",
            "Spread crushed tomatoes, leaving a border.",
            "Tear mozzarella and distribute evenly.",
            "Bake at 500°F (or as hot as your oven goes) for 10-15 minutes.",
            "Top with fresh basil, drizzle with olive oil, and sprinkle sea salt."
        ],
        "tags": ["pizza", "neapolitan", "classic", "vegetarian"]
    },
    {
        "title": "Osso Buco alla Milanese",
        "description": "Braised veal shanks in white wine and vegetables, finished with zesty gremolata.",
        "cuisine": "italian",
        "difficulty": "hard",
        "prep_time": 30,
        "cook_time": 150,
        "servings": 4,
        "image_url": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800",
        "ingredients": [
            "4 veal shanks, 2 inches thick",
            "1/2 cup flour for dredging",
            "4 tbsp butter",
            "1 onion, diced",
            "2 carrots, diced",
            "2 celery stalks, diced",
            "1 cup dry white wine",
            "1 can diced tomatoes",
            "2 cups beef broth",
            "Zest of 1 lemon",
            "2 cloves garlic, minced",
            "Fresh parsley, chopped"
        ],
        "instructions": [
            "Season and flour the veal shanks. Brown in butter on all sides.",
            "Remove meat. Sauté onion, carrots, and celery until soft.",
            "Add white wine and reduce by half.",
            "Add tomatoes and broth. Return veal to pot.",
            "Cover and braise at 325°F for 2-2.5 hours until tender.",
            "Make gremolata: mix lemon zest, garlic, and parsley.",
            "Serve veal topped with gremolata and cooking liquid."
        ],
        "tags": ["braised", "meat", "milanese", "special occasion"]
    },
    {
        "title": "Risotto ai Funghi Porcini",
        "description": "Creamy Arborio rice slowly cooked with earthy porcini mushrooms and parmesan.",
        "cuisine": "italian",
        "difficulty": "medium",
        "prep_time": 15,
        "cook_time": 35,
        "servings": 4,
        "image_url": "https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=800",
        "ingredients": [
            "1 oz dried porcini mushrooms",
            "6 cups chicken or vegetable broth",
            "4 tbsp butter, divided",
            "1 shallot, minced",
            "1.5 cups Arborio rice",
            "1/2 cup dry white wine",
            "1 cup parmesan, grated",
            "2 tbsp fresh parsley",
            "Salt and white pepper"
        ],
        "instructions": [
            "Soak porcini in 1 cup warm water for 20 minutes. Strain, reserve liquid, chop mushrooms.",
            "Heat broth with mushroom soaking liquid. Keep warm.",
            "Sauté shallot in 2 tbsp butter. Add rice, toast for 2 minutes.",
            "Add wine, stir until absorbed.",
            "Add broth one ladle at a time, stirring until absorbed before adding more.",
            "After 18-20 minutes, stir in mushrooms, remaining butter, and parmesan.",
            "Season and serve immediately with extra parmesan."
        ],
        "tags": ["risotto", "mushroom", "vegetarian", "comfort food"]
    },
    {
        "title": "Tiramisu",
        "description": "Layers of espresso-soaked ladyfingers and mascarpone cream, dusted with cocoa. Italy's beloved dessert.",
        "cuisine": "italian",
        "difficulty": "easy",
        "prep_time": 30,
        "cook_time": 0,
        "servings": 8,
        "image_url": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800",
        "ingredients": [
            "6 egg yolks",
            "3/4 cup sugar",
            "500g mascarpone cheese",
            "2 cups heavy cream",
            "2 cups strong espresso, cooled",
            "3 tbsp coffee liqueur (optional)",
            "400g ladyfinger cookies",
            "Unsweetened cocoa powder"
        ],
        "instructions": [
            "Whisk egg yolks and sugar until thick and pale.",
            "Add mascarpone and mix until smooth.",
            "Whip heavy cream to stiff peaks. Fold into mascarpone mixture.",
            "Mix espresso with coffee liqueur if using.",
            "Quickly dip ladyfingers in espresso and layer in dish.",
            "Spread half the cream, add another layer of dipped ladyfingers.",
            "Top with remaining cream. Refrigerate at least 4 hours.",
            "Dust generously with cocoa before serving."
        ],
        "tags": ["dessert", "coffee", "no-bake", "classic"]
    },
    {
        "title": "Gyros with Homemade Pita",
        "description": "Spiced lamb and beef layered with tomatoes, onions, and tzatziki in warm pita bread.",
        "cuisine": "greek",
        "difficulty": "medium",
        "prep_time": 40,
        "cook_time": 30,
        "servings": 6,
        "image_url": "https://images.unsplash.com/photo-1561651823-34feb02250e4?w=800",
        "ingredients": [
            "1 lb ground lamb",
            "1 lb ground beef",
            "1 onion, grated",
            "4 cloves garlic, minced",
            "2 tsp dried oregano",
            "1 tsp cumin",
            "1 tsp paprika",
            "Salt and pepper",
            "Pita bread",
            "Sliced tomatoes and onions",
            "Tzatziki sauce"
        ],
        "instructions": [
            "Mix lamb, beef, onion, garlic, and all spices.",
            "Press mixture firmly into a loaf pan.",
            "Bake at 350°F for 45 minutes.",
            "Let rest 15 minutes, then slice thinly.",
            "Crisp slices in a hot skillet.",
            "Serve in warm pita with tomatoes, onions, and tzatziki."
        ],
        "tags": ["street food", "meat", "sandwich"]
    },
    {
        "title": "Lasagna Bolognese",
        "description": "Classic Italian layered pasta with rich meat ragù, béchamel, and parmesan cheese.",
        "cuisine": "italian",
        "difficulty": "hard",
        "prep_time": 60,
        "cook_time": 90,
        "servings": 10,
        "image_url": "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=800",
        "ingredients": [
            "1 lb ground beef",
            "1/2 lb ground pork",
            "1 onion, diced",
            "2 carrots, diced",
            "2 celery stalks, diced",
            "1 cup red wine",
            "2 cans crushed tomatoes",
            "1/2 cup milk",
            "4 tbsp butter",
            "4 tbsp flour",
            "3 cups milk (for béchamel)",
            "1 lb lasagna sheets",
            "2 cups parmesan, grated"
        ],
        "instructions": [
            "Make ragù: brown meats, add vegetables, wine, tomatoes, and milk. Simmer 1 hour.",
            "Make béchamel: melt butter, whisk flour, gradually add milk. Cook until thick.",
            "Cook lasagna sheets according to package directions.",
            "Layer: ragù, pasta, béchamel, parmesan. Repeat 3-4 times.",
            "Top with béchamel and parmesan.",
            "Bake at 375°F for 45 minutes until bubbly and golden.",
            "Rest 15 minutes before serving."
        ],
        "tags": ["pasta", "casserole", "comfort food", "special occasion"]
    },
    {
        "title": "Baklava",
        "description": "Layers of crispy phyllo dough, chopped nuts, and honey syrup. A sweet Greek treasure.",
        "cuisine": "greek",
        "difficulty": "medium",
        "prep_time": 45,
        "cook_time": 50,
        "servings": 24,
        "image_url": "https://images.unsplash.com/photo-1598110750624-207050c4f28c?w=800",
        "ingredients": [
            "1 package phyllo dough",
            "1 cup butter, melted",
            "2 cups walnuts, chopped",
            "1 cup almonds, chopped",
            "1 tsp cinnamon",
            "1 cup sugar",
            "1 cup water",
            "1 cup honey",
            "1 tsp vanilla",
            "Zest of 1 lemon"
        ],
        "instructions": [
            "Mix nuts with cinnamon.",
            "Layer 8 phyllo sheets in buttered pan, brushing each with butter.",
            "Sprinkle 1/3 of nuts. Add 4 more phyllo sheets with butter.",
            "Repeat nut and phyllo layers twice more.",
            "Top with 8 final phyllo sheets, each brushed with butter.",
            "Cut into diamond shapes. Bake at 350°F for 50 minutes.",
            "Make syrup: boil sugar, water, honey, vanilla, and lemon zest for 10 minutes.",
            "Pour hot syrup over hot baklava. Let cool completely."
        ],
        "tags": ["dessert", "phyllo", "nuts", "sweet"]
    }
]


async def seed_recipes():
    """Seed the database with initial recipes if empty"""
    count = await db.recipes.count_documents({})
    if count == 0:
        for recipe_data in SEED_RECIPES:
            recipe = Recipe(**recipe_data)
            doc = recipe.model_dump()
            doc['created_at'] = doc['created_at'].isoformat()
            await db.recipes.insert_one(doc)
        logging.info(f"Seeded {len(SEED_RECIPES)} recipes")


@app.on_event("startup")
async def startup_event():
    await seed_recipes()


# Routes
@api_router.get("/")
async def root():
    return {"message": "CucinaMed API - Greek & Italian Recipes"}


@api_router.get("/recipes", response_model=List[Recipe])
async def get_recipes(
    cuisine: Optional[str] = Query(None, description="Filter by cuisine: greek or italian"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty: easy, medium, hard"),
    search: Optional[str] = Query(None, description="Search by title or description"),
    tag: Optional[str] = Query(None, description="Filter by tag")
):
    query = {}
    
    if cuisine:
        query["cuisine"] = cuisine.lower()
    
    if difficulty:
        query["difficulty"] = difficulty.lower()
    
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    if tag:
        query["tags"] = {"$in": [tag.lower()]}
    
    recipes = await db.recipes.find(query, {"_id": 0}).to_list(100)
    
    for recipe in recipes:
        if isinstance(recipe.get('created_at'), str):
            recipe['created_at'] = datetime.fromisoformat(recipe['created_at'])
    
    return recipes


@api_router.get("/recipes/{recipe_id}", response_model=Recipe)
async def get_recipe(recipe_id: str):
    recipe = await db.recipes.find_one({"id": recipe_id}, {"_id": 0})
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    if isinstance(recipe.get('created_at'), str):
        recipe['created_at'] = datetime.fromisoformat(recipe['created_at'])
    
    return recipe


@api_router.post("/recipes", response_model=Recipe)
async def create_recipe(recipe_data: RecipeCreate):
    recipe = Recipe(**recipe_data.model_dump())
    doc = recipe.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.recipes.insert_one(doc)
    return recipe


@api_router.get("/cuisines")
async def get_cuisines():
    return {
        "cuisines": [
            {"id": "greek", "name": "Greek", "description": "Mediterranean flavors from Greece"},
            {"id": "italian", "name": "Italian", "description": "Classic Italian cuisine"}
        ]
    }


@api_router.get("/tags")
async def get_tags():
    tags = await db.recipes.distinct("tags")
    return {"tags": sorted(tags)}


# Favorites endpoints
@api_router.post("/favorites", response_model=Favorite)
async def add_favorite(favorite_data: FavoriteCreate):
    # Check if recipe exists
    recipe = await db.recipes.find_one({"id": favorite_data.recipe_id}, {"_id": 0})
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    
    # Check if already favorited
    existing = await db.favorites.find_one({"recipe_id": favorite_data.recipe_id}, {"_id": 0})
    if existing:
        if isinstance(existing.get('created_at'), str):
            existing['created_at'] = datetime.fromisoformat(existing['created_at'])
        return existing
    
    favorite = Favorite(recipe_id=favorite_data.recipe_id)
    doc = favorite.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.favorites.insert_one(doc)
    return favorite


@api_router.delete("/favorites/{recipe_id}")
async def remove_favorite(recipe_id: str):
    result = await db.favorites.delete_one({"recipe_id": recipe_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    return {"message": "Favorite removed"}


@api_router.get("/favorites", response_model=List[Recipe])
async def get_favorites():
    favorites = await db.favorites.find({}, {"_id": 0}).to_list(100)
    recipe_ids = [f["recipe_id"] for f in favorites]
    
    recipes = await db.recipes.find({"id": {"$in": recipe_ids}}, {"_id": 0}).to_list(100)
    
    for recipe in recipes:
        if isinstance(recipe.get('created_at'), str):
            recipe['created_at'] = datetime.fromisoformat(recipe['created_at'])
    
    return recipes


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
