// Router module - handles client-side hash routing
export const routes = {
    CATALOG: 'catalog',
    CART: 'cart',
    PRODUCT: 'product',
    NOT_FOUND: 'not-found'
};

/**
 * Parses the current hash URL and returns the route name and params
 */
export function parseLocation() {
    const hash = window.location.hash || '#/';
    
    if (hash === '#/' || hash === '') {
        return { route: routes.CATALOG, params: {} };
    }
    
    if (hash === '#/cart') {
        return { route: routes.CART, params: {} };
    }
    
    // Match product details: #/product/prod-123
    const productMatch = hash.match(/^#\/product\/([\w-]+)$/);
    if (productMatch) {
        return {
            route: routes.PRODUCT,
            params: { id: productMatch[1] }
        };
    }
    
    return { route: routes.NOT_FOUND, params: {} };
}

/**
 * Navigate programmatically to a hash
 * @param {string} hash 
 */
export function navigate(hash) {
    window.location.hash = hash;
}

/**
 * Start the router listeners and broadcast initial route
 */
export function initRouter() {
    const handleRoute = () => {
        const current = parseLocation();
        window.dispatchEvent(new CustomEvent('route:changed', {
            detail: current
        }));
    };

    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('load', handleRoute);
    
    // Run once on initialization
    handleRoute();
}
