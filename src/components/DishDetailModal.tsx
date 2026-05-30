import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, Flame, Check, Sparkles, Heart, HelpCircle, Leaf, Sparkle, MessageSquareCode } from 'lucide-react';
import { MenuItem, MenuItemOption, CartItem } from '../types';
import DishReviews from './DishReviews';

interface DishDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  menuItem: MenuItem | null;
  allDishStats?: Record<string, { likesCount?: number; commentCount?: number }>;
}

export default function DishDetailModal({
  isOpen,
  onClose,
  menuItem,
  allDishStats,
}: DishDetailModalProps) {
  if (!isOpen || !menuItem) return null;

  // Local interactive states
  const [selectedOption, setSelectedOption] = useState<MenuItemOption | null>(
    menuItem.options && menuItem.options.length > 0 ? menuItem.options[0] : null
  );
  const [isLoved, setIsLoved] = useState<boolean>(false);
  const [showLoveAnimation, setShowLoveAnimation] = useState<boolean>(false);

  // Reset local state when item changes
  useEffect(() => {
    if (menuItem) {
      setSelectedOption(menuItem.options && menuItem.options.length > 0 ? menuItem.options[0] : null);
      // Stored key-value for favorite state
      const loved = localStorage.getItem(`loved-${menuItem.id}`);
      setIsLoved(loved === 'true');
    }
  }, [menuItem]);

  const toggleFavorite = () => {
    const newState = !isLoved;
    setIsLoved(newState);
    localStorage.setItem(`loved-${menuItem!.id}`, String(newState));
    if (newState) {
      setShowLoveAnimation(true);
      setTimeout(() => setShowLoveAnimation(false), 800);
    }
  };

  const activeDishId = selectedOption ? `${menuItem.id}_${selectedOption.id}` : menuItem.id;
  const currentStats = allDishStats?.[activeDishId];

  const basePrice = menuItem.price;
  const priceDelta = selectedOption ? selectedOption.priceDelta : 0;
  const singlePrice = basePrice + priceDelta;



  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop with custom blur */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md"
      />

      {/* Modal Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative bg-zinc-950 border border-orange-500/30 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl shadow-orange-950/20 text-zinc-100 max-h-[90vh] flex flex-col z-10"
        id="dish-modal-container"
      >
        {/* Top bar absolute controls */}
        <div className="absolute top-4 right-4 z-20 flex gap-2">
          {/* Favorite button */}
          <button
            onClick={toggleFavorite}
            className="p-3 rounded-full bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-700/50 hover:border-orange-500/40 transition-all text-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-500"
            title="Favorite"
            type="button"
          >
            <Heart className={`w-5 h-5 transition-all duration-300 ${isLoved ? 'fill-orange-400 scale-110' : 'text-zinc-400'}`} />
          </button>
          
          {/* Close button */}
          <button
            onClick={onClose}
            className="p-3 rounded-full bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-700/50 hover:border-orange-500/40 transition-all text-zinc-300 hover:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-orange-500"
            title="Close"
            type="button"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content wrapper */}
        <div className="overflow-y-auto flex-1 pb-4 leading-relaxed scrollbar-thin scrollbar-thumb-zinc-800">
          {/* Hero Banner Area */}
          <div className="relative h-64 sm:h-72 w-full overflow-hidden">
            <img
              src={selectedOption?.image || menuItem.image}
              alt={selectedOption?.name || menuItem.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover select-none filter brightness-95 transition-all duration-300"
            />
            {/* Dark vignette gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
            
            {/* Cultural traditional naming badge */}
            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
              <div>
                <span className="inline-block text-orange-400/90 font-mono text-[11px] uppercase tracking-[0.2em] font-medium mb-1">
                  Traditional Culinary Lore
                </span>
                <h1 className="text-2xl sm:text-3xl font-serif text-white font-semibold drop-shadow-md">
                  {selectedOption?.name || menuItem.name}
                </h1>
                <p className="text-orange-500 font-serif text-sm italic font-medium mt-0.5 tracking-wider">
                  {menuItem.nepaliName}
                </p>
              </div>
              <div className="bg-orange-500/10 backdrop-blur-md border border-orange-500/30 px-3 py-1.5 rounded-lg text-right hidden sm:block">
                <span className="text-[10px] text-orange-400 uppercase font-mono tracking-widest block">Standard Table Rate</span>
                <span className="text-lg font-serif font-semibold text-orange-400">NRs. {basePrice}</span>
              </div>
            </div>
          </div>

          <div className="px-5 sm:px-6 py-4 space-y-6">
            {/* Metadata Badges & Ratings */}
            <div className="flex flex-wrap items-center gap-3 border-b border-zinc-900 pb-4">
              <div className="flex items-center gap-3 px-3 py-1.5 bg-zinc-900/80 rounded-md border border-zinc-800 text-xs font-mono text-zinc-400">
                <span className="flex items-center gap-1.5" title="Total Loves">
                  <Heart className="w-3.5 h-3.5 text-orange-500" />
                  {currentStats?.likesCount || 0}
                </span>
                <span className="flex items-center gap-1.5 border-l border-zinc-700 pl-3" title="Total Reviews">
                  <MessageSquareCode className="w-3.5 h-3.5 text-zinc-400" />
                  {currentStats?.commentCount || 0}
                </span>
              </div>
              {menuItem.dietary.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 label-diet bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-md font-medium tracking-wide flex items-center"
                >
                  {tag === 'Vegetarian' || tag === 'Vegan' ? (
                    <Leaf className="w-3 h-3 text-emerald-500 mr-1" />
                  ) : tag === 'Chef Special' ? (
                    <Sparkles className="w-3 h-3 text-orange-400 mr-1" />
                  ) : (
                    <Sparkle className="w-3 h-3 text-purple-400 mr-1" />
                  )}
                  {tag}
                </span>
              ))}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs uppercase font-mono tracking-[0.15em] text-zinc-400 font-medium">Culinary Narrative</h3>
              <p className="text-zinc-300 text-[14.5px] leading-relaxed font-light">
                {menuItem.description}
              </p>
            </div>

            {/* NESTED DYNAMIC OPTIONS: EXPLICIT REQUEST COMPLIANCE (FOR MOMOS VS SPECIAL ITEMS) */}
            {menuItem.options && menuItem.options.length > 0 && (
              <div className="space-y-4 bg-zinc-900/40 border border-orange-500/10 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                    <h4 className="text-sm font-semibold text-orange-400 uppercase tracking-wider font-serif">
                      {menuItem.optionsLabel || 'Prep Varieties'}
                    </h4>
                  </div>
                  <span className="text-[10px] bg-orange-500/10 border border-orange-500/20 text-orange-400 px-2 py-0.5 rounded uppercase font-mono tracking-widest">
                    Interactive Section
                  </span>
                </div>

                {/* Option Pill Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {menuItem.options.map((opt) => {
                    const isSelected = selectedOption?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setSelectedOption(opt)}
                        type="button"
                        className={`w-full flex items-center p-2 rounded-lg border text-left transition-all relative overflow-hidden focus:outline-none ${
                          isSelected
                            ? 'bg-orange-500/10 border-orange-500 shadow-md shadow-orange-950/20'
                            : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {opt.image && (
                          <img 
                            src={opt.image} 
                            alt={opt.name} 
                            className={`w-10 h-10 rounded-md object-cover mr-3 shrink-0 ${isSelected ? 'brightness-110' : 'brightness-75 opacity-80'}`} 
                          />
                        )}
                        <div className="flex flex-col justify-center flex-1 overflow-hidden">
                          <span className={`text-xs truncate ${isSelected ? 'text-white font-medium' : 'text-zinc-400'}`}>{opt.name}</span>
                          {opt.priceDelta > 0 && (
                            <span className="font-mono text-[9px] text-orange-500 mt-0.5">
                              +{opt.priceDelta} NRs
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Animated Deep Explanation of the selected category variety - FULL DETAIL requested by user */}
                {selectedOption && (
                  <motion.div
                    key={selectedOption.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg space-y-3 mt-3 text-xs"
                  >
                    <div>
                      <span className="text-zinc-500 uppercase font-mono tracking-widest text-[9px] block">Prep Description</span>
                      <p className="text-zinc-300 leading-relaxed font-light text-[13px]">{selectedOption.description}</p>
                    </div>

                    {selectedOption.proteinSource && (
                      <div className="bg-zinc-900/70 p-2.5 border-l-2 border-orange-500 rounded">
                        <span className="text-orange-400 font-mono font-medium text-[10px] uppercase tracking-wider block">Preparation Style & Ingredients:</span>
                        <p className="text-zinc-300 leading-relaxed mt-0.5 font-light">{selectedOption.proteinSource}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-zinc-900">
                      <div>
                        <span className="text-zinc-500 font-mono text-[9px] tracking-widest block uppercase">Why People Love It:</span>
                        <p className="text-sky-300 font-light mt-0.5">{selectedOption.whyPeopleLoveIt}</p>
                      </div>
                      <div>
                        <span className="text-zinc-500 font-mono text-[9px] tracking-widest block uppercase">Did You Know? (Fact):</span>
                        <p className="text-orange-400/90 font-light mt-0.5 italic">"{selectedOption.funFact}"</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {/* Why People Love It / Lore Highlights (Always on display for the item itself) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Why Loved */}
              <div className="bg-zinc-900/35 border border-zinc-850 p-4 rounded-xl space-y-1.5 flex flex-col justify-start">
                <div className="flex items-center space-x-2 text-zinc-300">
                  <Heart className="w-4 h-4 text-orange-500 fill-orange-500/10" />
                  <h4 className="text-xs uppercase font-mono tracking-wider font-semibold">Why Foodies Love It</h4>
                </div>
                <p className="text-zinc-400 text-xs leading-relaxed font-light flex-1">
                  {menuItem.whyLoved}
                </p>
              </div>

              {/* Culinary Fact */}
              <div className="bg-orange-950/10 border border-orange-500/10 p-4 rounded-xl space-y-1.5 flex flex-col justify-start">
                <div className="flex items-center space-x-2 text-orange-400">
                  <HelpCircle className="w-4 h-4 text-orange-400" />
                  <h4 className="text-xs uppercase font-mono tracking-wider font-semibold">Historical Lore & Legend</h4>
                </div>
                <p className="text-orange-500/80 italic text-xs leading-relaxed font-light flex-1">
                  "{menuItem.fact}"
                </p>
              </div>
            </div>



            {/* Core Ingredients Tags */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase font-mono tracking-wider text-zinc-400 font-semibold">Featured Seasonings & Components</h4>
              <div className="flex flex-wrap gap-1.5">
                {(selectedOption ? selectedOption.ingredients : menuItem.ingredients).map((ing) => (
                  <span
                    key={ing}
                    className="px-2 py-1 bg-zinc-900 border border-zinc-850 text-zinc-400 text-[11px] rounded font-mono"
                  >
                    • {ing}
                  </span>
                ))}
              </div>
            </div>

            {/* Live Interactive Reviews & Loves System */}
            <DishReviews dishId={activeDishId} />
          </div>
        </div>

        {/* Sticky Luxury Food Footer Panel */}
        <div className="bg-zinc-900/90 border-t border-orange-500/20 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-xs text-zinc-500 uppercase font-mono tracking-wider">Culinary Pricing</span>
            <div className="bg-zinc-950 border border-zinc-800 rounded-lg py-2 px-3">
              <span className="font-serif text-sm font-semibold text-orange-400 font-sans">
                NRs. {singlePrice}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            {/* Real Instagram review link embedded in the detail card */}
            <a
              href="https://www.instagram.com/pramasstudio?igsh=MWtxbms5a3ZuaTFoNg%3D%3D&utm_source=qr"
              target="_blank"
              rel="noreferrer"
              className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-medium px-4 py-2.5 rounded-lg text-xs transition-opacity hover:opacity-90 flex items-center justify-center space-x-1.5 shadow"
            >
              <span className="font-semibold uppercase tracking-wider font-mono">Instagram Showcase</span>
            </a>
            
            <button
              onClick={onClose}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 font-medium px-6 py-2.5 rounded-xl transition-all duration-200 font-serif text-sm focus:outline-none"
              type="button"
            >
              Return to Menu
            </button>
          </div>
        </div>

        {/* Big Float Love Heart Animation */}
        <AnimatePresence>
          {showLoveAnimation && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [1, 1.4, 1], opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center text-orange-500"
            >
              <Heart className="w-32 h-32 fill-orange-500 text-orange-500" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
