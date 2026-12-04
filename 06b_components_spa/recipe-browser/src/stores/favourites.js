import { create } from 'zustand';

export const useFavouriteStore = create((set, get) => ({
    saved: [],

    load: async () => {
        const response = await fetch('/api/favourites');
        if (!response.ok) throw new Error(`HTTP response: ${response.status}`);
        set({ saved: await response.json() });
    },

    toggle: async (recipe) => {
        const isSaved = get().saved.some((r) => r.id === recipe.id);
        await fetch(`/api/favourites/${recipe.id}`, isSaved 
            ? { method: 'DELETE' }
            : {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(recipe),
            }
        );
        set((state) => ({
            saved: isSaved 
              ? state.saved.filter((r) => r.id !== recipe.id)
              : [...state.saved, recipe],
        }));
    },

    remove: async (id) => {
        await fetch(`/api/favourites/${id}`, { method: 'DELETE' });
        set((state) => ({saved: state.saved.filter((r) => r.id !== id)}));
    },

    clear: async () => {
        const ids = get().saved.map((r) => r.id);
        await Promise.all(
            ids.map((id) => fetch(`/api/favourites/${id}`, { method: 'DELETE' })),
        );
        set({ saved: [] });
    },
}));

// hack to experiment in the console
window.useFavouriteStore = useFavouriteStore;

useFavouriteStore.getState().load().catch((err) => console.error(err));

export const useIsFavourite = (id) => useFavouriteStore((state) => state.saved.some((r) => r.id === id));
export const useFavouriteCount = () => useFavouriteStore((state) => state.saved.length);