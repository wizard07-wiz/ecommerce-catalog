// Filters module - manages the catalog filtering and pagination state
const DEFAULT_STATE = {
    search: '',
    category: 'all',
    priceRange: [0, 2000],
    rating: 0,
    sortBy: 'default',
    page: 1
};

let state = { ...DEFAULT_STATE };

/**
 * Get a copy of the current filter state
 */
export function getFilters() {
    return { ...state };
}

/**
 * Set a filter property and dispatch an update event.
 * Resets page to 1 automatically on any change unless setting the page itself.
 * @param {string} key 
 * @param {*} value 
 */
export function setFilter(key, value) {
    if (!(key in state)) return;

    state[key] = value;

    // Reset pagination to page 1 for any search/filter changes
    if (key !== 'page') {
        state.page = 1;
    }

    dispatchChange();
}

/**
 * Set multiple filters at once and dispatch a single update event
 * @param {Object} newFilters 
 */
export function setFilters(newFilters) {
    let changed = false;
    for (const [key, value] of Object.entries(newFilters)) {
        if (key in state) {
            state[key] = value;
            changed = true;
        }
    }

    if (changed) {
        if (!('page' in newFilters)) {
            state.page = 1;
        }
        dispatchChange();
    }
}

/**
 * Reset all filter fields to defaults
 */
export function resetFilters() {
    state = { ...DEFAULT_STATE };
    dispatchChange();
}

// Dispatches a global event that other modules can listen to
function dispatchChange() {
    window.dispatchEvent(new CustomEvent('filters:changed', {
        detail: { filters: getFilters() }
    }));
}
