import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sparkles, QrCode, Utensils, Star, Leaf, CheckCircle2, Heart, MessageSquareCode } from 'lucide-react';
import { MENU_ITEMS, CATEGORY_TABS } from './data/menuData';
import { MenuItem } from './types';
import DishDetailModal from './components/DishDetailModal';
import MenuFilter from './components/MenuFilter';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

function DishImageCycle({ item }: { item: MenuItem }) {
  const [optIndex, setOptIndex] = useState(0);

  useEffect(() => {
    if (!item.options || item.options.length <= 1) return;
    const interval = setInterval(() => {
      setOptIndex(prev => (prev + 1) % item.options!.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [item]);

  const currentImage = item.options ? item.options[optIndex]?.image || item.image : item.image;

  return (
    <AnimatePresence mode="popLayout">
      <motion.img
        key={currentImage}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.5 }}
        src={currentImage}
        alt={item.name}
        className="w-full h-full absolute inset-0 object-cover transition-transform duration-500 group-hover:scale-105"
        referrerPolicy="no-referrer"
      />
    </AnimatePresence>
  );
}

export default function App() {
  // Main states
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDietary, setSelectedDietary] = useState<string>('all');
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [dishStats, setDishStats] = useState<Record<string, { likesCount?: number, commentCount?: number }>>({});

  // Read initial favorites
  useEffect(() => {
    const favs: string[] = [];
    MENU_ITEMS.forEach(m => {
      if (localStorage.getItem(`loved-${m.id}`) === 'true') {
        favs.push(m.id);
      }
    });
    setFavorites(favs);
  }, []);

  // Update favorites occasionally based on storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const favs: string[] = [];
      MENU_ITEMS.forEach(m => {
        if (localStorage.getItem(`loved-${m.id}`) === 'true') {
          favs.push(m.id);
        }
      });
      setFavorites(favs);
    };

    window.addEventListener('storage', handleStorageChange);
    // Poll local state briefly when modal closes to maintain icon syncing
    const interval = setInterval(handleStorageChange, 1200);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Real-time dish stats (likes and comment counts)
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'dish_stats'), (snap) => {
      const stats: Record<string, { likesCount?: number, commentCount?: number }> = {};
      snap.docs.forEach(doc => {
        stats[doc.id] = doc.data();
      });
      setDishStats(stats);
    });
    return unsub;
  }, []);

  // Filter Menu logic
  const filteredMenuItems = MENU_ITEMS.filter((item) => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nepaliName.includes(searchQuery) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.ingredients.some((i) => i.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesDietary =
      selectedDietary === 'all' ||
      item.dietary.includes(selectedDietary as any);

    return matchesCategory && matchesSearch && matchesDietary;
  });

  return (
    <div className="min-h-screen bg-[#080808] immersive-gradient-bg text-stone-100 flex flex-col font-sans relative overflow-x-hidden antialiased selection:bg-orange-500 selection:text-zinc-950">
      
      {/* Background Ambience Layer - glowing hearth fire styling */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[100px] pointer-events-none opacity-20 filter blur-[80px] bg-orange-500 rounded-full" />
      <div className="absolute top-[40vh] left-0 w-72 h-72 pointer-events-none opacity-[0.03] filter blur-[100px] bg-orange-600 rounded-full" />
      
      {/* Main Luxury Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-900/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-orange-400 p-[1px] shadow-md shadow-orange-950/40 relative group">
              <div className="w-full h-full bg-zinc-950 rounded-[11px] flex items-center justify-center transition-all group-hover:bg-zinc-900">
                <Utensils className="w-5 h-5 text-orange-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-[0.4em] text-orange-500/80 font-semibold leading-none mb-1">Est. 1994 • Elite</span>
                <h1 className="text-2xl font-light tracking-tighter font-serif italic text-white leading-none">
                  Himalayan <span className="font-bold not-italic text-orange-500">Hearth</span>
                </h1>
              </div>
            </div>
          </div>

          {/* Socials Link trigger */}
          <div className="flex items-center space-x-3">
            {/* Instagram link */}
            <a
              href="https://www.instagram.com/pramasstudio?igsh=MWtxbms5a3ZuaTFoNg%3D%3D&utm_source=qr"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center px-4 py-2 text-[12px] text-zinc-100 hover:text-orange-400 bg-zinc-900 border border-zinc-800 rounded-xl font-mono transition-colors shadow-lg"
              title="Follow us on Instagram for reviews and updates"
            >
              <span className="w-2 h-2 rounded-full bg-orange-500 mr-2 shrink-0 animate-pulse" />
              <span>Instagram Review Board</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Container Wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 lg:py-8 space-y-8 relative">
        
        {/* Immersive Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl border border-orange-500/15 bg-zinc-950 bg-gradient-to-r from-zinc-950 via-zinc-900/60 to-zinc-950 px-6 py-8 sm:py-10 text-center sm:text-left shadow-xl" id="dinebrand-banner">
          {/* Subtle textured back-pattern */}
          <div className="absolute inset-0 opacity-[0.03] bg-cover bg-center pointer-events-none" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&q=80&w=1200')" }} />
          
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center space-x-1 px-3 py-1 bg-orange-500/5 rounded-full border border-orange-500/20 text-xs text-orange-400 font-mono tracking-wider">
                <Sparkles className="w-3.5 h-3.5 mr-1" />
                <span>Indigenes Mountain Gastronomy</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-zinc-100 font-bold tracking-tight">
                Noble Flavors of the Gorkha Trails
              </h1>
              <p className="text-zinc-400 text-sm font-light leading-relaxed">
                Welcome to Mustang luxury dining. Tap any culinary entry on your terminal map below to customize spices, choose regional prep styles (including steam, broth, or chili tossed Nepalese Momos), learn local history, and transfix your table's hearth-fire order.
              </p>
            </div>
            
            {/* Live Instagram Link QR Box */}
            <a 
              href="https://www.instagram.com/pramasstudio?igsh=MWtxbms5a3ZuaTFoNg%3D%3D&utm_source=qr"
              target="_blank"
              rel="noreferrer"
              className="bg-zinc-900/85 border border-zinc-800 p-4 rounded-xl flex flex-col items-center justify-center text-center shrink-0 w-44 hover:border-orange-500/40 hover:bg-zinc-900 transition-all duration-300 group cursor-pointer"
            >
              <QrCode className="w-10 h-10 text-orange-400 mb-1.5 group-hover:scale-105 transition-transform" />
              <div className="text-[10px] font-semibold text-zinc-500 uppercase tracking-widest font-mono">Our Instagram</div>
              <span className="text-xs text-orange-400 font-serif font-medium mt-0.5 group-hover:underline">Follow & Review</span>
              <p className="text-[9px] text-zinc-500 font-mono mt-0.5 max-w-[130px] leading-relaxed">
                Scan or click to view our media and guest stories.
              </p>
            </a>
          </div>
        </section>

        {/* Filters Panel & Menu Items split */}
        <section className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Filters & Live Table Session Logs */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-zinc-900/25 border border-zinc-900 rounded-2xl p-4 sm:p-5 shadow-sm space-y-6 lg:sticky lg:top-28">
              
              {/* Menu Filters Subcomponent */}
              <MenuFilter
                categories={CATEGORY_TABS}
                activeCategory={activeCategory}
                onActiveCategoryChange={setActiveCategory}
                searchQuery={searchQuery}
                onSearchQueryChange={setSearchQuery}
                selectedDietary={selectedDietary}
                onDietaryChange={setSelectedDietary}
              />
            </div>
          </div>

          {/* Delicacy Listings Grid */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl text-zinc-100 font-semibold tracking-wide">
                  Himalayan Apothecary & Kitchen
                </h2>
                <p className="text-zinc-500 text-xs font-mono tracking-wider mt-0.5">
                  Showing {filteredMenuItems.length} recipes matched
                </p>
              </div>

              {/* Reset quickly if filters didn't return much */}
              {(searchQuery || selectedDietary !== 'all' || activeCategory !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDietary('all');
                    setActiveCategory('all');
                  }}
                  className="text-xs text-orange-500 hover:text-orange-400 font-serif font-medium tracking-wide focus:outline-none"
                  type="button"
                >
                  Clear All Filters
                </button>
              )}
            </div>

            {/* Empty lookup state */}
            {filteredMenuItems.length === 0 ? (
              <div className="py-20 text-center space-y-3 border border-dashed border-zinc-900 rounded-2xl" id="no-recipes-match">
                <p className="text-zinc-500 text-sm font-light">No traditional delicacies match your exact filters.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDietary('all');
                  }}
                  className="bg-zinc-900 border border-zinc-800 text-orange-400 text-xs py-2 px-4 rounded-lg font-serif hover:border-zinc-700 transition-all font-medium focus:outline-none"
                  type="button"
                >
                  Reset Spices & Search
                </button>
              </div>
            ) : (
              /* Grid Layout */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6" id="menulist-grid">
                {filteredMenuItems.map((item) => {
                  const isFav = favorites.includes(item.id);
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      whileHover={{ y: -4 }}
                      transition={{ type: 'spring', damping: 25, stiffness: 350 }}
                      onClick={() => setSelectedMenuItem(item)}
                      className="bg-zinc-900/30 hover:bg-zinc-900/50 border border-zinc-900 hover:border-orange-500/20 rounded-xl overflow-hidden shadow transition-all duration-300 flex flex-col h-full cursor-pointer group"
                    >
                      {/* Dish Thumbnail */}
                      <div className="relative h-48 w-full overflow-hidden shrink-0 bg-zinc-950">
                        <DishImageCycle item={item} />
                        {/* Shadow vignette */}
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-85" />
                        
                        {/* Absolute floating stats */}
                        <div className="absolute top-3 left-3 right-3 flex justify-between items-start pointer-events-none">
                          <span className="px-2 py-1 bg-zinc-950/80 backdrop-blur-sm shadow border border-zinc-800 text-[10px] font-mono tracking-wider rounded uppercase text-zinc-300 font-semibold flex items-center">
                            🌶️ {item.spicyLevel > 0 ? 'Spice level ' + item.spicyLevel : 'Not spicy'}
                          </span>
                          
                          {/* Favorite indicator sync */}
                          {isFav && (
                            <span className="p-1 rounded-full bg-orange-500/90 text-zinc-950 shadow">
                              <Heart className="w-3.5 h-3.5 fill-current" />
                            </span>
                          )}
                        </div>

                        {/* Traditional price tag floating on image bottom-right */}
                        <div className="absolute bottom-3 right-3 bg-orange-500 text-zinc-950 py-1 px-2.5 rounded-lg font-serif font-semibold text-xs shadow-md">
                          NRs. {item.price}
                        </div>
                      </div>

                      {/* Card Explanations */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-baseline">
                            <h3 className="font-serif text-[15px] sm:text-md text-zinc-100 font-semibold tracking-wide truncate">
                              {item.name}
                            </h3>
                          </div>
                          
                          <p className="text-orange-500/90 font-serif text-[12px] italic tracking-wider">
                            {item.nepaliName}
                          </p>

                          <p className="text-zinc-400 text-xs leading-relaxed font-light line-clamp-2">
                            {item.description}
                          </p>
                        </div>

                        {/* Footer details */}
                        <div className="flex items-center justify-between pt-3 border-t border-zinc-950/45 shrink-0">
                          <div className="flex items-center gap-3 text-zinc-500 font-mono text-[10px]">
                            <span className="flex items-center gap-1.5" title="Total Loves">
                              <Heart className="w-3.5 h-3.5 text-orange-500" />
                              {item.options ? item.options.reduce((sum, opt) => sum + (dishStats[`${item.id}_${opt.id}`]?.likesCount || 0), 0) + (dishStats[item.id]?.likesCount || 0) : (dishStats[item.id]?.likesCount || 0)}
                            </span>
                            <span className="flex items-center gap-1.5" title="Total Reviews">
                              <MessageSquareCode className="w-3.5 h-3.5 text-zinc-400" />
                              {item.options ? item.options.reduce((sum, opt) => sum + (dishStats[`${item.id}_${opt.id}`]?.commentCount || 0), 0) + (dishStats[item.id]?.commentCount || 0) : (dishStats[item.id]?.commentCount || 0)}
                            </span>
                          </div>
                          
                          <span className="text-[10px] text-orange-500 uppercase font-mono tracking-widest font-semibold flex items-center space-x-1 hover:text-orange-400">
                            <span>Inspect & Customize</span>
                            <span>→</span>
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>



      </main>

      {/* Elegant minimalist footer */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-6 text-center text-zinc-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-serif">
            Himalayan Hearth © 2026. Handcrafted for elite Nepalese culinary experiences.
          </p>
          <div className="flex items-center space-x-4 text-[11px] font-mono">
            <a 
              href="https://www.instagram.com/pramasstudio?igsh=MWtxbms5a3ZuaTFoNg%3D%3D&utm_source=qr"
              target="_blank"
              rel="noreferrer"
              className="text-orange-500 hover:text-orange-400 font-semibold"
            >
              INSTAGRAM REVIEW
            </a>
            <span className="text-zinc-800">•</span>
            <span className="text-zinc-650">LALITPUR • KATHMANDU • MUSTANG</span>
          </div>
        </div>
      </footer>

      {/* DISH DETAIL MODAL OVERLAY */}
      <AnimatePresence>
        {selectedMenuItem && (
          <DishDetailModal
            isOpen={selectedMenuItem !== null}
            onClose={() => setSelectedMenuItem(null)}
            menuItem={selectedMenuItem}
            allDishStats={dishStats}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
