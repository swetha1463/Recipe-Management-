import React, { useState, useEffect } from 'react';
import { Star, ChevronDown, ChevronRight, X, Search, Loader2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000';

const StarRating = ({ rating }) => {
  // Handle null or undefined ratings
  if (!rating && rating !== 0) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-sm text-gray-400">No rating</span>
      </div>
    );
  }
  
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${
            i < fullStars
              ? 'fill-yellow-400 text-yellow-400'
              : i === fullStars && hasHalfStar
              ? 'fill-yellow-400 text-yellow-400 opacity-50'
              : 'text-gray-300'
          }`}
        />
      ))}
      <span className="ml-1 text-sm text-gray-600">{rating.toFixed(1)}</span>
    </div>
  );
};

const RecipeDrawer = ({ recipe, onClose }) => {
  const [timeExpanded, setTimeExpanded] = useState(false);

  if (!recipe) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white shadow-xl overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-start z-10">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{recipe.title}</h2>
            <p className="text-sm text-gray-600 mt-1">{recipe.cuisine}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
            <p className="text-gray-600">{recipe.description}</p>
          </div>

          <div>
            <button
              onClick={() => setTimeExpanded(!timeExpanded)}
              className="flex items-center gap-2 font-semibold text-gray-700 hover:text-gray-900"
            >
              Total Time: {recipe.total_time} minutes
              {timeExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            {timeExpanded && (
              <div className="mt-2 ml-4 space-y-1 text-sm text-gray-600">
                <p>Prep Time: {recipe.prep_time} minutes</p>
                <p>Cook Time: {recipe.cook_time} minutes</p>
              </div>
            )}
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-2">Serves</h3>
            <p className="text-gray-600">{recipe.serves}</p>
          </div>

          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Nutrition Facts</h3>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <tbody>
                  {Object.entries(recipe.nutrients).map(([key, value], idx) => (
                    <tr key={key} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="px-4 py-2 font-medium text-gray-700 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </td>
                      <td className="px-4 py-2 text-gray-600">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function RecipeApp() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    title: '',
    cuisine: '',
    rating: '',
    total_time: ''
  });

  useEffect(() => {
    fetchRecipes();
  }, [page, limit]);

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/recipes?page=${page}&limit=${limit}`);
      const data = await response.json();
      setRecipes(data.data);
      setTotal(data.total);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    setPage(1);
    
    try {
      const params = new URLSearchParams();
      if (filters.title) params.append('title', filters.title);
      if (filters.cuisine) params.append('cuisine', filters.cuisine);
      if (filters.rating) params.append('rating', `>=${filters.rating}`);
      if (filters.total_time) params.append('total_time', `<=${filters.total_time}`);
      
      const response = await fetch(`${API_BASE_URL}/api/recipes/search?${params.toString()}`);
      const data = await response.json();
      setRecipes(data.data);
      setTotal(data.data.length);
    } catch (error) {
      console.error('Error searching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const totalPages = Math.ceil(total / limit);

  if (loading && recipes.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Recipe Management System</h1>

        <div className="bg-white rounded-lg shadow mb-6 p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <input
              type="text"
              placeholder="Search by title..."
              value={filters.title}
              onChange={(e) => handleFilterChange('title', e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Search by cuisine..."
              value={filters.cuisine}
              onChange={(e) => handleFilterChange('cuisine', e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Min rating..."
              value={filters.rating}
              onChange={(e) => handleFilterChange('rating', e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              placeholder="Max time (min)..."
              value={filters.total_time}
              onChange={(e) => handleFilterChange('total_time', e.target.value)}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            onClick={handleSearch}
            className="w-full md:w-auto px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            Search Recipes
          </button>
        </div>

        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-600">Showing {recipes.length} of {total} recipes</p>
          <select
            value={limit}
            onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={15}>15 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>
        </div>

        {recipes.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg">No recipes found</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Cuisine</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Rating</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Total Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Serves</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recipes.map((recipe) => (
                  <tr
                    key={recipe.id}
                    onClick={() => setSelectedRecipe(recipe)}
                    className="hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">{recipe.title}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{recipe.cuisine}</td>
                    <td className="px-6 py-4"><StarRating rating={recipe.rating} /></td>
                    <td className="px-6 py-4 text-sm text-gray-600">{recipe.total_time} min</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{recipe.serves}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="px-4 py-2">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {selectedRecipe && (
        <RecipeDrawer recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
      )}
    </div>
  );
}