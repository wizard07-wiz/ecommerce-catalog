// Cart module - LocalStorage-backed cart state with event notifications
import { getProductById } from './products.js';

const STORAGE_KEY = 'ecommerce_cart';

// Load cart state from LocalStorage
function loadCart() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("Failed to load cart from storage", e);
        return [];
    }
}

// Save cart state to LocalStorage
function saveCart(cartState) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cartState));
        // Broadcast custom event that cart was updated
        window.dispatchEvent(new CustomEvent('cart:updated', {
            detail: { cart: getCart() }
        }));
    } catch (e) {
        console.error("Failed to save cart to storage", e);
    }
}

/**
 * Returns detailed cart items with full product details resolved.
 * Filters out products that might no longer exist in the DB.
 */
export function getCart() {
    const rawCart = loadCart();
    return rawCart.map(item => {
        const product = getProductById(item.productId);
        if (!product) return null;
        return {
            product,
            quantity: item.quantity
        };
    }).filter(Boolean);
}

/**
 * Add an item to the cart, or increase quantity if it already exists
 * @param {string} productId 
 * @param {number} quantity 
 */
export function addItem(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) return { success: false, message: "Product not found" };

    const cartState = loadCart();
    const existing = cartState.find(item => item.productId === productId);
    const currentQty = existing ? existing.quantity : 0;
    const targetQty = currentQty + quantity;

    // Verify stock limit
    if (targetQty > product.stock) {
        return { 
            success: false, 
            message: `Cannot add more. Only ${product.stock} units available in stock.` 
        };
    }

    if (existing) {
        existing.quantity = targetQty;
    } else {
        cartState.push({ productId, quantity: targetQty });
    }

    saveCart(cartState);
    return { success: true, message: `Added ${product.name} to cart!` };
}

/**
 * Update quantity of a product in the cart directly
 * @param {string} productId 
 * @param {number} quantity 
 */
export function updateQuantity(productId, quantity) {
    const product = getProductById(productId);
    if (!product) return { success: false, message: "Product not found" };

    if (quantity <= 0) {
        return removeItem(productId);
    }

    // Verify stock limit
    if (quantity > product.stock) {
        return { 
            success: false, 
            message: `Cannot update. Only ${product.stock} units available in stock.` 
        };
    }

    let cartState = loadCart();
    const existing = cartState.find(item => item.productId === productId);
    if (existing) {
        existing.quantity = quantity;
        saveCart(cartState);
        return { success: true };
    }
    return { success: false, message: "Item not in cart" };
}

/**
 * Remove product from cart
 * @param {string} productId 
 */
export function removeItem(productId) {
    let cartState = loadCart();
    const initialLength = cartState.length;
    cartState = cartState.filter(item => item.productId !== productId);
    
    if (cartState.length !== initialLength) {
        saveCart(cartState);
        return { success: true, message: "Item removed from cart" };
    }
    return { success: false, message: "Item not in cart" };
}

/**
 * Empty the cart
 */
export function clearCart() {
    saveCart([]);
}

/**
 * Returns total number of individual items in cart
 */
export function getCartCount() {
    return loadCart().reduce((sum, item) => sum + item.quantity, 0);
}

/**
 * Returns overall sum price of all cart items
 */
export function getCartTotal() {
    return getCart().reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
}
