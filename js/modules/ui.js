// UI module - handles all rendering, template construction, DOM manipulations, and user event handling
import { getCategories, getFilteredProducts, getProductById } from './products.js';
import * as cart from './cart.js';
import * as filters from './filters.js';
import { parseLocation, navigate, routes } from './router.js';

// DOM Cache
let appViewEl;
let globalSearchInput;
let clearSearchBtn;
let themeToggleBtn;
let cartBadgeEl;
let productModalEl;
let modalProductDetailEl;
let modalCloseBtn;
let toastContainerEl;

/**
 * Initialize all UI bindings, cache elements, and register global event listeners
 */
export function initUI() {
    // Cache core elements
    appViewEl = document.getElementById('app-view');
    globalSearchInput = document.getElementById('global-search');
    clearSearchBtn = document.getElementById('clear-search-btn');
    themeToggleBtn = document.getElementById('theme-toggle');
    cartBadgeEl = document.getElementById('cart-badge');
    productModalEl = document.getElementById('product-modal');
    modalProductDetailEl = document.getElementById('modal-product-detail');
    modalCloseBtn = document.getElementById('modal-close');
    toastContainerEl = document.getElementById('toast-container');

    // Bind Global Header Event Listeners
    setupHeaderListeners();

    // Bind Global Modal Event Listeners
    setupModalListeners();

    // Initialize Theme
    initTheme();

    // Initialize Cart Badge
    updateCartBadge();

    // Listen to custom module events
    window.addEventListener('route:changed', handleRouteChanged);
    window.addEventListener('cart:updated', updateCartBadge);
    window.addEventListener('filters:changed', handleFiltersChanged);
}

/* ==========================================================================
   Global Event Handlers & Subscriptions
   ========================================================================== */

function setupHeaderListeners() {
    // Theme toggler
    themeToggleBtn.addEventListener('click', () => {
        const isDark = document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        updateThemeIcon(isDark);
        showToast(isDark ? 'Dark mode enabled' : 'Light mode enabled', 'info');
    });

    // Real-time search in header
    globalSearchInput.addEventListener('input', (e) => {
        const val = e.target.value;
        filters.setFilter('search', val);
        
        // Show/hide clear button
        if (val.length > 0) {
            clearSearchBtn.classList.remove('hidden');
        } else {
            clearSearchBtn.classList.add('hidden');
        }

        // If we are not on the catalog route, redirect to catalog to show search results
        const { route } = parseLocation();
        if (route !== routes.CATALOG) {
            navigate('#/');
        }
    });

    // Clear search
    clearSearchBtn.addEventListener('click', () => {
        globalSearchInput.value = '';
        clearSearchBtn.classList.add('hidden');
        filters.setFilter('search', '');
        globalSearchInput.focus();
    });
}

function setupModalListeners() {
    // Close modal via button click
    modalCloseBtn.addEventListener('click', closeModal);

    // Close modal via clicking overlay background
    productModalEl.addEventListener('click', (e) => {
        if (e.target === productModalEl) {
            closeModal();
        }
    });

    // Close modal via Escape key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !productModalEl.classList.contains('hidden')) {
            closeModal();
        }
    });
}

function handleRouteChanged(e) {
    const { route, params } = e.detail;

    // Remove active routing classes from header icons
    document.getElementById('cart-btn').classList.toggle('active', route === routes.CART);

    switch (route) {
        case routes.CATALOG:
            renderCatalogView();
            break;
        case routes.CART:
            renderCartView();
            break;
        case routes.PRODUCT:
            // Ensure catalog is rendered in background if accessing direct product link,
            // then open the modal for the product detail
            if (!document.querySelector('.catalog-layout')) {
                renderCatalogView();
            }
            openProductDetailModal(params.id);
            break;
        default:
            renderNotFoundView();
            break;
    }
}

function handleFiltersChanged(e) {
    const activeFilters = e.detail.filters;
    
    // Synchronize global search input value (in case filter was changed programmatically or reset)
    if (globalSearchInput.value !== activeFilters.search) {
        globalSearchInput.value = activeFilters.search;
        if (activeFilters.search.length > 0) {
            clearSearchBtn.classList.remove('hidden');
        } else {
            clearSearchBtn.classList.add('hidden');
        }
    }

    // If currently rendering catalog layout, perform incremental DOM update of catalog content
    if (document.querySelector('.catalog-layout')) {
        updateCatalogContent();
    }
}

function updateCartBadge() {
    const count = cart.getCartCount();
    cartBadgeEl.textContent = count;
    
    // Add brief animation pulse
    cartBadgeEl.classList.remove('pulse');
    void cartBadgeEl.offsetWidth; // Trigger reflow
    cartBadgeEl.classList.add('pulse');
}

/* ==========================================================================
   Theme Management
   ========================================================================== */

function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const isDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    document.body.classList.toggle('dark-theme', isDark);
    updateThemeIcon(isDark);
}

function updateThemeIcon(isDark) {
    const icon = themeToggleBtn.querySelector('i');
    if (isDark) {
        icon.className = 'fa-solid fa-sun';
    } else {
        icon.className = 'fa-solid fa-moon';
    }
}

/* ==========================================================================
   View Renderers
   ========================================================================== */

/**
 * Render the full layout of the Catalog (Sidebar Filters + Products Display grid)
 */
function renderCatalogView() {
    const categories = getCategories();
    const currentFilters = filters.getFilters();

    // Construct the wrapper grid layout
    appViewEl.innerHTML = `
        <div class="catalog-layout">
            <!-- Sidebar Filter Panel -->
            <aside class="catalog-sidebar" id="filter-sidebar">
                <div class="sidebar-header">
                    <h2><i class="fa-solid fa-sliders"></i> Filters</h2>
                    <button id="reset-filters-btn" class="text-btn">Reset All</button>
                </div>

                <!-- Categories -->
                <div class="filter-group">
                    <h3>Categories</h3>
                    <div class="category-list">
                        <button class="category-pill ${currentFilters.category === 'all' ? 'active' : ''}" data-category="all">
                            <span>All Products</span>
                        </button>
                        ${categories.map(cat => `
                            <button class="category-pill ${currentFilters.category.toLowerCase() === cat.toLowerCase() ? 'active' : ''}" data-category="${cat}">
                                <span>${cat}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <!-- Price Range Filter -->
                <div class="filter-group">
                    <h3>Price Range</h3>
                    <div class="price-slider-wrapper">
                        <div class="range-inputs">
                            <div class="range-field">
                                <span>Min</span>
                                <input type="number" id="price-min" value="${currentFilters.priceRange[0]}" min="0" max="2000" step="50">
                            </div>
                            <div class="range-field">
                                <span>Max</span>
                                <input type="number" id="price-max" value="${currentFilters.priceRange[1]}" min="0" max="2000" step="50">
                            </div>
                        </div>
                        <input type="range" id="price-slider" min="0" max="2000" step="50" value="${currentFilters.priceRange[1]}">
                        <div class="slider-ticks">
                            <span>$0</span>
                            <span>$1000</span>
                            <span>$2000+</span>
                        </div>
                    </div>
                </div>

                <!-- Star Ratings Filter -->
                <div class="filter-group">
                    <h3>Minimum Rating</h3>
                    <div class="rating-filter-list">
                        ${[4, 3, 2, 1].map(stars => `
                            <label class="rating-option">
                                <input type="radio" name="rating-filter" value="${stars}" ${currentFilters.rating === stars ? 'checked' : ''}>
                                <div class="stars-row">
                                    ${Array.from({ length: 5 }, (_, idx) => `
                                        <i class="${idx < stars ? 'fa-solid' : 'fa-regular'} fa-star"></i>
                                    `).join('')}
                                    <span class="rating-label">& Up</span>
                                </div>
                            </label>
                        `).join('')}
                    </div>
                </div>
            </aside>

            <!-- Catalog Products Section -->
            <section class="catalog-products-container">
                <div class="catalog-toolbar">
                    <div class="toolbar-info">
                        <button id="mobile-filter-toggle" class="mobile-filter-toggle btn secondary">
                            <i class="fa-solid fa-sliders"></i> Filters
                        </button>
                        <span id="results-count" class="results-count">Loading products...</span>
                    </div>
                    <div class="toolbar-actions">
                        <label for="sort-select">Sort By</label>
                        <select id="sort-select" class="sort-select">
                            <option value="default" ${currentFilters.sortBy === 'default' ? 'selected' : ''}>Featured</option>
                            <option value="price-asc" ${currentFilters.sortBy === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                            <option value="price-desc" ${currentFilters.sortBy === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
                            <option value="rating" ${currentFilters.sortBy === 'rating' ? 'selected' : ''}>Highest Rated</option>
                            <option value="name" ${currentFilters.sortBy === 'name' ? 'selected' : ''}>Alphabetical</option>
                        </select>
                    </div>
                </div>

                <!-- Products Grid -->
                <div id="products-grid" class="products-grid">
                    <!-- Skeleton screens will display first, replaced instantly by updateCatalogContent() -->
                    ${Array.from({ length: 8 }, () => `
                        <div class="product-card skeleton">
                            <div class="skeleton-img"></div>
                            <div class="skeleton-text line-1"></div>
                            <div class="skeleton-text line-2"></div>
                            <div class="skeleton-text line-3"></div>
                        </div>
                    `).join('')}
                </div>

                <!-- Pagination Panel -->
                <div id="pagination-controls" class="pagination-controls"></div>
            </section>
        </div>
    `;

    // Bind catalog view specific event listeners
    bindCatalogListeners();

    // Trigger initial products load inside the skeleton placeholder
    updateCatalogContent();
}

function bindCatalogListeners() {
    const layoutEl = document.querySelector('.catalog-layout');
    if (!layoutEl) return;

    // Mobile Sidebar filter overlay toggle
    const mobileToggle = document.getElementById('mobile-filter-toggle');
    const sidebar = document.getElementById('filter-sidebar');
    if (mobileToggle && sidebar) {
        mobileToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    // Category button clicks
    layoutEl.addEventListener('click', (e) => {
        const catBtn = e.target.closest('.category-pill');
        if (catBtn) {
            const category = catBtn.dataset.category;
            // Deactivate all, activate clicked
            document.querySelectorAll('.category-pill').forEach(btn => btn.classList.remove('active'));
            catBtn.classList.add('active');
            filters.setFilter('category', category);
            
            // Close mobile sidebar if open
            if (sidebar) sidebar.classList.remove('open');
        }
    });

    // Reset filters
    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            filters.resetFilters();
            
            // Re-render catalog view completely to reset the checked attributes and input values easily
            renderCatalogView();
            showToast("Filters reset successfully", "info");
        });
    }

    // Price controls
    const priceSlider = document.getElementById('price-slider');
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');

    if (priceSlider && priceMin && priceMax) {
        // Range slider drag updates max input, and triggers query
        priceSlider.addEventListener('input', (e) => {
            const maxVal = parseInt(e.target.value, 10);
            priceMax.value = maxVal;
            filters.setFilter('priceRange', [parseInt(priceMin.value, 10), maxVal]);
        });

        // Numeric inputs validation and filter updates
        const handlePriceInput = () => {
            let min = parseInt(priceMin.value, 10) || 0;
            let max = parseInt(priceMax.value, 10) || 2000;
            if (min > max) {
                const temp = min;
                min = max;
                max = temp;
                priceMin.value = min;
                priceMax.value = max;
            }
            priceSlider.value = max;
            filters.setFilter('priceRange', [min, max]);
        };

        priceMin.addEventListener('change', handlePriceInput);
        priceMax.addEventListener('change', handlePriceInput);
    }

    // Rating radio selectors
    const ratingRadios = document.getElementsByName('rating-filter');
    ratingRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            filters.setFilter('rating', parseInt(e.target.value, 10));
            // Close mobile sidebar if open
            if (sidebar) sidebar.classList.remove('open');
        });
    });

    // Sorting dropdown
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            filters.setFilter('sortBy', e.target.value);
        });
    }
}

/**
 * Perform incremental update on the Products Grid, Total count, and Pagination controls
 */
function updateCatalogContent() {
    const gridEl = document.getElementById('products-grid');
    const countEl = document.getElementById('results-count');
    const paginationEl = document.getElementById('pagination-controls');
    if (!gridEl) return;

    const activeFilters = filters.getFilters();
    const result = getFilteredProducts(activeFilters);

    // Update Results Header text
    countEl.textContent = `Showing ${result.products.length} of ${result.totalItems} products`;

    // Render Product Cards
    if (result.products.length === 0) {
        gridEl.innerHTML = `
            <div class="empty-state-catalog">
                <i class="fa-solid fa-magnifying-glass-minus empty-icon"></i>
                <h3>No products found</h3>
                <p>We couldn't find matches. Try adjusting your query or filters.</p>
                <button class="btn primary" id="empty-clear-btn">Clear Search & Filters</button>
            </div>
        `;
        document.getElementById('empty-clear-btn').addEventListener('click', () => {
            filters.resetFilters();
            renderCatalogView();
        });
        paginationEl.innerHTML = '';
        return;
    }

    gridEl.innerHTML = result.products.map(product => {
        const starHTML = Array.from({ length: 5 }, (_, i) => `
            <i class="${i < Math.round(product.rating) ? 'fa-solid' : 'fa-regular'} fa-star"></i>
        `).join('');

        const isOutOfStock = product.stock === 0;
        const lowStock = product.stock > 0 && product.stock <= 5;

        return `
            <article class="product-card" data-id="${product.id}">
                <div class="product-card-img-wrapper" onclick="window.location.hash='#/product/${product.id}'">
                    <img src="${product.image}" alt="${product.name}" class="product-card-img" loading="lazy">
                    ${isOutOfStock ? `<span class="badge out-of-stock">Out of Stock</span>` : ''}
                    ${lowStock ? `<span class="badge low-stock">Only ${product.stock} Left</span>` : ''}
                    <div class="card-overlay">
                        <button class="btn secondary view-details-btn">Quick View</button>
                    </div>
                </div>
                <div class="product-card-info">
                    <span class="product-card-category">${product.category}</span>
                    <h3 class="product-card-title" onclick="window.location.hash='#/product/${product.id}'">${product.name}</h3>
                    <div class="product-card-rating">
                        <div class="stars">${starHTML}</div>
                        <span class="score">${product.rating}</span>
                        <span class="count">(${product.reviewsCount})</span>
                    </div>
                    <div class="product-card-footer">
                        <span class="product-card-price">$${product.price.toLocaleString()}</span>
                        <button class="btn icon-add-btn add-to-cart-quick-btn" 
                                data-id="${product.id}" 
                                ${isOutOfStock ? 'disabled' : ''}
                                aria-label="Add ${product.name} to Cart">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    // Bind Quick View and Add-to-cart buttons
    gridEl.querySelectorAll('.add-to-cart-quick-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id;
            const res = cart.addItem(id, 1);
            if (res.success) {
                showToast(res.message, 'success');
            } else {
                showToast(res.message, 'error');
            }
        });
    });

    gridEl.querySelectorAll('.product-card').forEach(card => {
        // Let clicking on text titles or visual overlays trigger details modal routing
        const detailsTriggers = card.querySelectorAll('.view-details-btn, .product-card-title, .product-card-img-wrapper');
        detailsTriggers.forEach(trig => {
            trig.addEventListener('click', (e) => {
                // Ensure we don't block propagation of the inner Quick View button click
                if (e.target.closest('.add-to-cart-quick-btn')) return;
                const id = card.dataset.id;
                navigate(`#/product/${id}`);
            });
        });
    });

    // Render Pagination Controls
    renderPagination(result.currentPage, result.totalPages);
}

function renderPagination(current, total) {
    const paginationEl = document.getElementById('pagination-controls');
    if (!paginationEl) return;

    if (total <= 1) {
        paginationEl.innerHTML = '';
        return;
    }

    let buttonsHTML = `
        <button class="pagination-btn arrow" ${current === 1 ? 'disabled' : ''} data-page="${current - 1}">
            <i class="fa-solid fa-chevron-left"></i>
        </button>
    `;

    for (let p = 1; p <= total; p++) {
        // Show all pages if small, otherwise print standard sliding window
        if (total <= 6 || p === 1 || p === total || (p >= current - 1 && p <= current + 1)) {
            buttonsHTML += `
                <button class="pagination-btn ${p === current ? 'active' : ''}" data-page="${p}">${p}</button>
            `;
        } else if (p === 2 || p === total - 1) {
            buttonsHTML += `<span class="pagination-dots">...</span>`;
        }
    }

    buttonsHTML += `
        <button class="pagination-btn arrow" ${current === total ? 'disabled' : ''} data-page="${current + 1}">
            <i class="fa-solid fa-chevron-right"></i>
        </button>
    `;

    paginationEl.innerHTML = buttonsHTML;

    // Attach listeners
    paginationEl.querySelectorAll('.pagination-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.hasAttribute('disabled')) return;
            const targetPage = parseInt(btn.dataset.page, 10);
            filters.setFilter('page', targetPage);
            // Scroll back up to catalog toolbar top smoothly
            document.querySelector('.catalog-products-container').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

/**
 * Render Shopping Cart Page
 */
function renderCartView() {
    const cartItems = cart.getCart();
    
    if (cartItems.length === 0) {
        appViewEl.innerHTML = `
            <div class="cart-empty-view">
                <i class="fa-solid fa-basket-shopping empty-icon"></i>
                <h2>Your Shopping Cart is Empty</h2>
                <p>Add products to your cart from our tech catalog and buy what you love.</p>
                <a href="#/" class="btn primary">Start Shopping</a>
            </div>
        `;
        return;
    }

    const subtotal = cart.getCartTotal();
    const shipping = subtotal > 500 ? 0 : 15;
    const estimatedTax = subtotal * 0.08; // 8% sales tax
    const totalOrder = subtotal + shipping + estimatedTax;

    appViewEl.innerHTML = `
        <div class="cart-layout">
            <!-- Left: Items list -->
            <div class="cart-items-section">
                <div class="cart-section-header">
                    <h2>Shopping Cart (${cart.getCartCount()} items)</h2>
                    <button id="clear-full-cart-btn" class="text-btn danger-text"><i class="fa-regular fa-trash-can"></i> Clear Cart</button>
                </div>
                
                <div class="cart-items-list">
                    ${cartItems.map(item => {
                        const prod = item.product;
                        const itemSubtotal = prod.price * item.quantity;
                        
                        return `
                            <article class="cart-item-row" data-id="${prod.id}">
                                <div class="item-img-wrapper" onclick="window.location.hash='#/product/${prod.id}'">
                                    <img src="${prod.image}" alt="${prod.name}">
                                </div>
                                <div class="item-details">
                                    <span class="item-category">${prod.category}</span>
                                    <h3 class="item-title" onclick="window.location.hash='#/product/${prod.id}'">${prod.name}</h3>
                                    <span class="item-price-unit">Unit Price: $${prod.price.toLocaleString()}</span>
                                </div>
                                <div class="item-actions">
                                    <div class="qty-stepper">
                                        <button class="qty-btn dec-qty-btn" data-id="${prod.id}"><i class="fa-solid fa-minus"></i></button>
                                        <span class="qty-value">${item.quantity}</span>
                                        <button class="qty-btn inc-qty-btn" data-id="${prod.id}" ${item.quantity >= prod.stock ? 'disabled' : ''}><i class="fa-solid fa-plus"></i></button>
                                    </div>
                                    <button class="remove-item-btn" data-id="${prod.id}" aria-label="Remove item"><i class="fa-regular fa-trash-can"></i></button>
                                </div>
                                <div class="item-subtotal-cell">
                                    <span class="subtotal-label">Subtotal</span>
                                    <span class="subtotal-val">$${itemSubtotal.toLocaleString()}</span>
                                </div>
                            </article>
                        `;
                    }).join('')}
                </div>

                <a href="#/" class="back-shopping-link"><i class="fa-solid fa-arrow-left"></i> Continue Shopping</a>
            </div>

            <!-- Right: Order summary card -->
            <aside class="cart-summary-sidebar">
                <div class="summary-card">
                    <h3>Order Summary</h3>
                    
                    <div class="summary-line">
                        <span>Items Subtotal</span>
                        <span>$${subtotal.toLocaleString()}</span>
                    </div>
                    <div class="summary-line">
                        <span>Shipping Delivery</span>
                        <span>${shipping === 0 ? 'FREE' : `$${shipping}`}</span>
                    </div>
                    <div class="summary-line">
                        <span>Estimated Tax (8%)</span>
                        <span>$${estimatedTax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    
                    <hr class="divider">

                    <div class="summary-line total-line">
                        <span>Order Total</span>
                        <span class="grand-total-price">$${totalOrder.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>

                    <button id="checkout-btn" class="btn primary full-width checkout-btn">
                        <i class="fa-solid fa-lock"></i> Proceed to Checkout
                    </button>
                </div>
            </aside>
        </div>
    `;

    bindCartListeners();
}

function bindCartListeners() {
    const layoutEl = document.querySelector('.cart-layout');
    if (!layoutEl) return;

    // Clear whole cart
    const clearBtn = document.getElementById('clear-full-cart-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm("Are you sure you want to empty your shopping cart?")) {
                cart.clearCart();
                renderCartView();
                showToast("Cart cleared", "info");
            }
        });
    }

    // Inc / Dec / Remove item bindings
    layoutEl.addEventListener('click', (e) => {
        // Decrease quantity button
        const decBtn = e.target.closest('.dec-qty-btn');
        if (decBtn) {
            const id = decBtn.dataset.id;
            const items = cart.getCart();
            const currentItem = items.find(i => i.product.id === id);
            if (currentItem) {
                cart.updateQuantity(id, currentItem.quantity - 1);
                renderCartView();
            }
            return;
        }

        // Increase quantity button
        const incBtn = e.target.closest('.inc-qty-btn');
        if (incBtn) {
            const id = incBtn.dataset.id;
            const items = cart.getCart();
            const currentItem = items.find(i => i.product.id === id);
            if (currentItem) {
                const res = cart.updateQuantity(id, currentItem.quantity + 1);
                if (!res.success) {
                    showToast(res.message, 'error');
                }
                renderCartView();
            }
            return;
        }

        // Remove single item button
        const removeBtn = e.target.closest('.remove-item-btn');
        if (removeBtn) {
            const id = removeBtn.dataset.id;
            const res = cart.removeItem(id);
            if (res.success) {
                showToast(res.message, 'info');
                renderCartView();
            }
            return;
        }

        // Checkout button
        const checkoutBtn = e.target.closest('.checkout-btn');
        if (checkoutBtn) {
            alert("Thank you for demonstrating QuantumTech! This checkout is mock-up. Clearing your cart now.");
            cart.clearCart();
            navigate('#/');
        }
    });
}

function renderNotFoundView() {
    appViewEl.innerHTML = `
        <div class="not-found-view">
            <i class="fa-solid fa-triangle-exclamation empty-icon"></i>
            <h2>404 - Page Not Found</h2>
            <p>The tech products or route you are looking for does not exist.</p>
            <a href="#/" class="btn primary">Return to Home</a>
        </div>
    `;
}

/* ==========================================================================
   Product Detail Modal Handling
   ========================================================================== */

function openProductDetailModal(productId) {
    const product = getProductById(productId);
    if (!product) {
        showToast("Product details not found.", "error");
        navigate('#/');
        return;
    }

    // Generate reviews comments markup
    const starsRow = (rating) => Array.from({ length: 5 }, (_, i) => `
        <i class="${i < Math.round(rating) ? 'fa-solid' : 'fa-regular'} fa-star"></i>
    `).join('');

    const reviewItemsHTML = product.reviews.map(rev => `
        <div class="modal-review-card">
            <div class="review-meta">
                <span class="review-author">${rev.author}</span>
                <span class="review-date">${rev.date}</span>
            </div>
            <div class="review-rating">${starsRow(rev.rating)}</div>
            <p class="review-comment">"${rev.comment}"</p>
        </div>
    `).join('');

    const specLinesHTML = Object.entries(product.specs).map(([key, val]) => `
        <tr>
            <td class="spec-label">${key}</td>
            <td class="spec-value">${val}</td>
        </tr>
    `).join('');

    const isOutOfStock = product.stock === 0;

    modalProductDetailEl.innerHTML = `
        <div class="product-modal-grid">
            <!-- Modal Left: Product Media Gallery -->
            <div class="modal-gallery">
                <div class="main-image-container">
                    <img src="${product.image}" id="modal-main-img" alt="${product.name}">
                </div>
            </div>

            <!-- Modal Right: Product Details Form -->
            <div class="modal-details-panel">
                <span class="modal-category">${product.category}</span>
                <h1 class="modal-title">${product.name}</h1>
                
                <div class="modal-rating-row">
                    <div class="stars">${starsRow(product.rating)}</div>
                    <span class="score">${product.rating}</span>
                    <span class="reviews-count">(${product.reviewsCount} verified reviews)</span>
                </div>

                <div class="modal-price-row">
                    <span class="modal-price">$${product.price.toLocaleString()}</span>
                    <span class="stock-status ${isOutOfStock ? 'out' : product.stock <= 5 ? 'low' : 'in'}">
                        <i class="fa-solid ${isOutOfStock ? 'fa-circle-xmark' : 'fa-circle-check'}"></i> 
                        ${isOutOfStock ? 'Out of Stock' : product.stock <= 5 ? `Only ${product.stock} Left in Stock!` : 'In Stock & Ready to Ship'}
                    </span>
                </div>

                <p class="modal-description">${product.description}</p>

                <!-- Configuration Options -->
                <div class="modal-config-group">
                    <label class="config-label">${product.variantKey}:</label>
                    <div class="config-value-badge">${product.variantValue}</div>
                </div>

                <!-- Add to Cart Controller -->
                <div class="modal-actions-bar">
                    <div class="modal-qty-selector">
                        <button id="modal-dec-qty" class="qty-control-btn" ${isOutOfStock ? 'disabled' : ''}><i class="fa-solid fa-minus"></i></button>
                        <span id="modal-qty-val" class="qty-display-value">1</span>
                        <button id="modal-inc-qty" class="qty-control-btn" ${isOutOfStock ? 'disabled' : ''}><i class="fa-solid fa-plus"></i></button>
                    </div>
                    <button id="modal-add-to-cart-btn" class="btn primary flex-btn" ${isOutOfStock ? 'disabled' : ''}>
                        <i class="fa-solid fa-cart-plus"></i> Add to Cart
                    </button>
                </div>

                <!-- Detailed Specifications Tab Table -->
                <div class="modal-specs-section">
                    <h3>Technical Specifications</h3>
                    <table class="specs-table">
                        <tbody>
                            ${specLinesHTML}
                        </tbody>
                    </table>
                </div>

                <!-- Customer Reviews Section -->
                <div class="modal-reviews-section">
                    <h3>Customer Reviews</h3>
                    <div class="modal-reviews-list">
                        ${reviewItemsHTML}
                    </div>
                </div>
            </div>
        </div>
    `;

    // Make modal HTML visible
    productModalEl.classList.remove('hidden');
    productModalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Stop background scrolling

    // Bind quantity and action handlers inside the Modal
    bindModalActionHandlers(product);
}

function bindModalActionHandlers(product) {
    const qtyValEl = document.getElementById('modal-qty-val');
    const decBtn = document.getElementById('modal-dec-qty');
    const incBtn = document.getElementById('modal-inc-qty');
    const addBtn = document.getElementById('modal-add-to-cart-btn');

    if (!qtyValEl || product.stock === 0) return;

    let currentQty = 1;

    decBtn.addEventListener('click', () => {
        if (currentQty > 1) {
            currentQty--;
            qtyValEl.textContent = currentQty;
        }
    });

    incBtn.addEventListener('click', () => {
        if (currentQty < product.stock) {
            currentQty++;
            qtyValEl.textContent = currentQty;
        } else {
            showToast(`Only ${product.stock} items in stock.`, "warning");
        }
    });

    addBtn.addEventListener('click', () => {
        const res = cart.addItem(product.id, currentQty);
        if (res.success) {
            showToast(res.message, 'success');
            closeModal();
        } else {
            showToast(res.message, 'error');
        }
    });
}

function closeModal() {
    productModalEl.classList.add('hidden');
    productModalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Re-enable background scrolling
    
    // Fall back URL routing from product hash back to main catalog
    const { route } = parseLocation();
    if (route === routes.PRODUCT) {
        navigate('#/');
    }
}

/* ==========================================================================
   Toast Notifications
   ========================================================================== */

/**
 * Display a premium, self-destructing CSS toast notification banner
 * @param {string} message 
 * @param {'success' | 'error' | 'warning' | 'info'} type 
 */
export function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'fa-circle-check';
    if (type === 'error') iconClass = 'fa-circle-exclamation';
    else if (type === 'warning') iconClass = 'fa-triangle-exclamation';
    else if (type === 'info') iconClass = 'fa-circle-info';

    toast.innerHTML = `
        <i class="fa-solid ${iconClass} toast-icon"></i>
        <span class="toast-message">${message}</span>
        <button class="toast-close" aria-label="Close Notification"><i class="fa-solid fa-xmark"></i></button>
    `;

    toastContainerEl.appendChild(toast);

    // Simple close on button click
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    });

    // Auto dismiss after 3.5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }
    }, 3500);
}
