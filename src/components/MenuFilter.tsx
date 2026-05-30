import { Search, ListFilter, Leaf, Star, Sparkles, Flame } from 'lucide-react';
import { CategoryTab } from '../types';

interface MenuFilterProps {
  categories: CategoryTab[];
  activeCategory: string;
  onActiveCategoryChange: (id: any) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  selectedDietary: string;
  onDietaryChange: (diet: string) => void;
}

export default function MenuFilter({
  categories,
  activeCategory,
  onActiveCategoryChange,
  searchQuery,
  onSearchQueryChange,
  selectedDietary,
  onDietaryChange,
}: MenuFilterProps) {
  const dietaryFilters = [
    { label: 'All Recipes', value: 'all' },
    { label: 'Vegetarian Only', value: 'Vegetarian' },
    { label: 'Gluten-Free', value: 'Gluten-Free' },
    { label: 'Chef Specials', value: 'Chef Special' },
    { label: 'Himalayan Authentic', value: 'Authentic' },
  ];

  return (
    <div className="space-y-6" id="menu-filter-section">
      {/* Search Row */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Input Container */}
        <div className="relative flex-1">
          <label htmlFor="search-input" className="sr-only">Search our culinary masterpieces</label>
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-zinc-500" />
          </div>
          <input
            id="search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search momos, thakali platters, crispy sukuti, mint infusions..."
            className="w-full text-sm font-light bg-zinc-900/50 hover:bg-zinc-900/90 focus:bg-zinc-900 border border-zinc-900 hover:border-zinc-800 focus:border-orange-500/50 rounded-xl pl-11 pr-4 py-3 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-orange-500/30 transition-all font-sans"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchQueryChange('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-zinc-300 text-xs font-mono focus:outline-none"
              type="button"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Culinary Category Tabs */}
      <div className="space-y-2">
        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono font-medium block">
          Select Himalayan Path
        </span>
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none" id="category-tab-container">
          {categories.map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onActiveCategoryChange(tab.id)}
                type="button"
                className={`flex items-center space-x-2 py-3 px-5 rounded-xl border text-xs font-serif font-medium tracking-wide shrink-0 transition-all focus:outline-none ${
                  isActive
                    ? 'bg-orange-500 text-zinc-950 border-orange-400 font-semibold shadow-lg shadow-orange-500/10'
                    : 'bg-zinc-900/40 border-zinc-900 hover:border-zinc-850 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab.id === 'signatures' && <Sparkles className="w-4 h-4 shrink-0" />}
                {tab.id === 'momos' && <Sparkles className="w-4 h-4 shrink-0" />}
                {tab.id === 'sekuwa-choila' && <Flame className="w-4 h-4 shrink-0" />}
                {tab.id === 'beverages' && <ListFilter className="w-4 h-4 shrink-0" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dietary Filtering Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-zinc-900/60">
        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono font-medium mr-2">
          Dietary Filters:
        </span>
        {dietaryFilters.map((diet) => {
          const isSelected = selectedDietary === diet.value;
          return (
            <button
              key={diet.value}
              onClick={() => onDietaryChange(diet.value)}
              className={`px-3 py-1.5 text-[11px] rounded-lg border font-mono tracking-wide transition-all ${
                isSelected
                  ? 'bg-zinc-100 text-zinc-950 border-zinc-50 font-medium'
                  : 'bg-zinc-950 border-zinc-900 hover:border-zinc-850 text-zinc-500 hover:text-zinc-300'
              }`}
              type="button"
            >
              {diet.value === 'Vegetarian' && <Leaf className="inline w-3 h-3 text-emerald-500 mr-1 shrink-0" />}
              {diet.value === 'Chef Special' && <Star className="inline w-3 h-3 text-orange-500 mr-1 shrink-0" />}
              <span>{diet.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
