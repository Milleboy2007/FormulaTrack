import React, { createContext, useContext, useEffect, useState } from 'react';
const Context = createContext(null);
export function FavoritesProvider({children}) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ft_local_favorites') || '[]'); } catch { return []; }
  });
  useEffect(() => { localStorage.setItem('ft_local_favorites', JSON.stringify(items)); }, [items]);
  const toggle = (id) => setItems(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  return <Context.Provider value={{items,toggle,isFavorite:id=>items.includes(id)}}>{children}</Context.Provider>;
}
export function useFavorites() { return useContext(Context); }
