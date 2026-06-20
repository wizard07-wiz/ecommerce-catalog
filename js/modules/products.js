// Products module - 100+ dynamically generated products and search/filtering/sorting utilities

const CATEGORIES = [
    "Laptops",
    "Smartphones",
    "Tablets",
    "Accessories",
    "Peripherals",
    "Monitors",
    "Headphones",
    "Cameras"
];

// High-quality category photos from Unsplash (curated to load fast and look consistent)
const CATEGORY_IMAGES = {
    "Laptops": [
        "https://images.unsplash.com/photo-1496181130204-755241544e35?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=500&q=80"
    ],
    "Smartphones": [
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1565849906461-0ee2699479b6?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=500&q=80"
    ],
    "Tablets": [
        "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1527698266440-12104e498b76?auto=format&fit=crop&w=500&q=80"
    ],
    "Accessories": [
        "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1624456113121-1860840003b5?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&w=500&q=80"
    ],
    "Peripherals": [
        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=500&q=80"
    ],
    "Monitors": [
        "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1585791780658-f0029904375b?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1616440347437-b1c73416efc2?auto=format&fit=crop&w=500&q=80"
    ],
    "Headphones": [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=500&q=80"
    ],
    "Cameras": [
        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=500&q=80",
        "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=500&q=80"
    ]
};

// Base products metadata
const BASE_PRODUCTS = {
    "Laptops": [
        { name: "AeroBook Pro", price: 799, desc: "A sleek, lightweight laptop designed for professional productivity on the go." },
        { name: "Titan Gaming 15", price: 1299, desc: "High-performance gaming beast with advanced cooling and cutting-edge graphics." },
        { name: "Zenith Creator Duo", price: 1599, desc: "Dual-screen powerhouse optimized for video editors, digital artists, and power users." },
        { name: "FlexNote Flip", price: 649, desc: "Versatile 2-in-1 touchscreen convertible laptop perfect for students and light tasks." }
    ],
    "Smartphones": [
        { name: "Nexus Pixel Prime", price: 699, desc: "Pure Android experience with a class-leading camera powered by intelligent AI algorithms." },
        { name: "Aura Pro Max", price: 999, desc: "Ultra-premium flagship device with an stunning AMOLED display and stellar build quality." },
        { name: "Volt Max Battery", price: 349, desc: "Affordable smartphone boasting a massive battery that lasts up to three full days." },
        { name: "FoldVibe Pro", price: 1399, desc: "Revolutionary folding screen smartphone with advanced multi-tasking software features." }
    ],
    "Tablets": [
        { name: "TabSlate 11", price: 399, desc: "Bright 11-inch screen ideal for streaming media, social networking, and gaming." },
        { name: "TabSlate Pro Artist", price: 799, desc: "Creative professional tablet with hyper-responsive stylus support and high color accuracy." },
        { name: "TabSlate Go Lite", price: 199, desc: "Compact and durable budget tablet, excellent for reading, kids, and travel." },
        { name: "TabSlate Office 12", price: 599, desc: "2-in-1 productivity tablet with keyboard support, designed to replace your secondary laptop." }
    ],
    "Accessories": [
        { name: "SuperCharge Powerbank 20k", price: 49, desc: "20,000mAh portable battery bank with ultra-fast power delivery charging." },
        { name: "MagSync Wireless Stand", price: 39, desc: "Magnetic wireless charging stand supporting fast charging for phones and earbuds." },
        { name: "ProHub USB-C 8-in-1", price: 59, desc: "Aluminum USB-C multi-port adapter with HDMI, SD card reader, and power delivery." },
        { name: "ErgoDesk Laptop Stand", price: 29, desc: "Adjustable ergonomic aluminum laptop stand to elevate your screen and improve posture." }
    ],
    "Peripherals": [
        { name: "Apex Mechanical Keyboard", price: 119, desc: "Tactile mechanical keyboard featuring custom linear switches and customizable RGB backlight." },
        { name: "Glide Precision Mouse", price: 79, desc: "High-precision ergonomic wireless mouse with multiple programmable macro buttons." },
        { name: "UltraWide 4K Webcam", price: 99, desc: "Crystal clear 4K web camera with built-in dual noise-canceling stereo microphones." },
        { name: "SoundBar Compact Studio", price: 89, desc: "Space-saving desktop soundbar designed to deliver rich audio clarity for PC setups." }
    ],
    "Monitors": [
        { name: "VisionPro 27\" QHD", price: 299, desc: "27-inch Quad HD monitor featuring crisp resolution, IPS panel, and color calibration." },
        { name: "Horizon Curve 34\" UW", price: 599, desc: "34-inch curved ultrawide gaming monitor with 144Hz refresh rate and FreeSync support." },
        { name: "Spectra Pro 32\" 4K", price: 799, desc: "Professional 32-inch 4K monitor designed for color-critical workflows like photo editing." },
        { name: "SwiftPlay 24\" 240Hz", price: 249, desc: "Ultra-fast 240Hz competitive esports gaming monitor with 1ms response time." }
    ],
    "Headphones": [
        { name: "Acoustic ANC Over-Ear", price: 199, desc: "Premium over-ear headphones with industry-leading hybrid active noise cancellation." },
        { name: "SonicPods TWS", price: 89, desc: "Compact true wireless earbuds with immersive bass, secure fit, and quick charge case." },
        { name: "AirStream Open-Run", price: 129, desc: "Bone conduction wireless headphones designed specifically for outdoor running and sports." },
        { name: "GamerVibe Pro Headset", price: 79, desc: "Immersive 7.1 surround sound gaming headset with a crystal-clear detachable microphone." }
    ],
    "Cameras": [
        { name: "Lumix Focus Mirrorless", price: 1199, desc: "Compact mirrorless camera capturing stunning 4K video and high-resolution stills." },
        { name: "ActionCam Extreme 4K", price: 299, desc: "Rugged, waterproof action camera with state-of-the-art electronic image stabilization." },
        { name: "RetroSnap Instant", price: 99, desc: "Vintage-styled instant film camera with automatic exposure and built-in selfie mirror." },
        { name: "PrimeFocus DSLR Kit", price: 849, desc: "Great beginner DSLR camera bundle including a high-quality 18-55mm zoom lens." }
    ]
};

// Deterministic random generator helpers to ensure stability across page reloads
function createRandom(seed) {
    let state = seed;
    return function() {
        const x = Math.sin(state++) * 10000;
        return x - Math.floor(x);
    };
}

// Generate reviews
const REVIEW_COMMENTS = [
    "Amazing product, exceeded all my expectations! Highly recommend.",
    "Very solid performance. The build quality is premium.",
    "Good value for money. Had some minor issues, but customer support resolved it.",
    "Not bad, but I expected a bit more durability.",
    "Excellent design, extremely easy to use. 5 stars!",
    "Exactly as advertised. Shipping was super fast as well.",
    "Decent, but battery/durability could be better.",
    "A game changer for my daily workflow! Will buy again.",
    "Satisfactory purchase. Works perfectly for what I need.",
    "Highly disappointed with the shipping packaging, but the item itself works great."
];

const NAMES = ["Alex M.", "Taylor S.", "Jordan K.", "Casey B.", "Morgan P.", "Riley T.", "Jamie L.", "Robin H.", "Drew W.", "Skyler D."];

function generateReviews(randomFn, rating, count) {
    const reviews = [];
    for (let i = 0; i < count; i++) {
        const nameIdx = Math.floor(randomFn() * NAMES.length);
        const commentIdx = Math.floor(randomFn() * REVIEW_COMMENTS.length);
        // Review rating is centered around the product rating +/- 1
        const offset = Math.floor(randomFn() * 3) - 1; // -1, 0, 1
        const revRating = Math.max(1, Math.min(5, Math.round(rating) + offset));
        
        reviews.push({
            id: `rev-${Math.floor(randomFn() * 1000000)}`,
            author: NAMES[nameIdx],
            rating: revRating,
            date: new Date(Date.now() - Math.floor(randomFn() * 60 * 24 * 60 * 60 * 1000)).toLocaleDateString(),
            comment: REVIEW_COMMENTS[commentIdx]
        });
    }
    return reviews;
}

// Programmatically generate 100+ items
export function generateProducts() {
    const productsList = [];
    const rand = createRandom(42); // Seeded random generator
    let globalId = 1;

    CATEGORIES.forEach((category) => {
        const bases = BASE_PRODUCTS[category];
        const categoryImagesList = CATEGORY_IMAGES[category];

        bases.forEach((base, baseIndex) => {
            // Let's create variants. Each base product will have 3-4 variants
            const numVariants = 3 + Math.floor(rand() * 2); // 3 or 4 variants
            
            // Define variant dimensions based on category
            let variantKey = "Color";
            let variantOptions = ["Silver", "Space Gray", "Midnight Blue", "Rose Gold"];
            
            if (category === "Laptops" || category === "Tablets" || category === "Smartphones") {
                variantKey = "Spec";
                variantOptions = [
                    "128GB Storage / 6GB RAM",
                    "256GB Storage / 8GB RAM",
                    "512GB Storage / 16GB RAM",
                    "1TB Storage / 32GB RAM"
                ];
            } else if (category === "Monitors") {
                variantKey = "Refresh Rate / Display";
                variantOptions = ["60Hz Standard Panel", "144Hz Gamer Panel", "240Hz Pro Panel", "HDR Creator Panel"];
            } else if (category === "Accessories" || category === "Peripherals" || category === "Headphones" || category === "Cameras") {
                variantKey = "Color";
                variantOptions = ["Charcoal Black", "Polar White", "Gunmetal Grey", "Ocean Blue"];
            }

            for (let v = 0; v < numVariants; v++) {
                const variantValue = variantOptions[v % variantOptions.length];
                const variantName = `${base.name} (${variantValue})`;
                
                // Adjust price depending on the variant index (e.g. higher specs, higher cost)
                const priceOffset = variantKey === "Spec" ? (v * 150) : (v * 15);
                const finalPrice = Math.max(15, base.price + priceOffset);
                
                // Stock should be randomized between 0 and 50
                const stock = Math.floor(rand() * 51);

                // Rating should be standard (e.g. between 3.2 and 4.9)
                const rating = Math.round((3.2 + rand() * 1.7) * 10) / 10;

                // Pick image matching this variant from category images
                const imageIndex = v % categoryImagesList.length;
                const image = categoryImagesList[imageIndex];

                const specs = {
                    "Brand": "QuantumTech",
                    "Warranty": "1 Year Manufacturer Warranty",
                    [variantKey]: variantValue
                };

                // Add some category-specific specs
                if (category === "Laptops") {
                    specs["Processor"] = v === 3 ? "Intel Core i9 / M3 Max" : v === 2 ? "Intel Core i7 / M3 Pro" : "Intel Core i5 / M3 Base";
                    specs["OS"] = "OS Pre-installed";
                } else if (category === "Smartphones" || category === "Tablets") {
                    specs["Connectivity"] = "5G + Wi-Fi 6E";
                    specs["Camera Details"] = "Multi-lens AI Sensor array";
                } else if (category === "Monitors") {
                    specs["Aspect Ratio"] = "16:9 Aspect Ratio";
                    specs["Ports"] = "2x HDMI, 1x DisplayPort, 1x USB-C";
                }

                // Generate review count
                const numReviews = 5 + Math.floor(rand() * 15);
                const reviews = generateReviews(rand, rating, numReviews);

                productsList.push({
                    id: `prod-${globalId++}`,
                    name: variantName,
                    baseName: base.name,
                    category: category,
                    price: finalPrice,
                    rating: rating,
                    stock: stock,
                    image: image,
                    description: `${base.desc} Featuring premium specs, high-quality materials, and the latest technologies in the market.`,
                    variantKey: variantKey,
                    variantValue: variantValue,
                    specs: specs,
                    reviews: reviews,
                    reviewsCount: reviews.length
                });
            }
        });
    });

    return productsList;
}

// Single initialized database list
export const products = generateProducts();

// Query Methods
export function getCategories() {
    return CATEGORIES;
}

export function getProductById(id) {
    return products.find(p => p.id === id) || null;
}

/**
 * Filter, search, sort, and paginate products
 * @param {Object} options
 * @param {string} options.search
 * @param {string} options.category
 * @param {number[]} options.priceRange - [min, max]
 * @param {number} options.rating - minimum rating
 * @param {string} options.sortBy - 'price-asc', 'price-desc', 'rating', 'name'
 * @param {number} options.page - current page
 * @param {number} options.limit - products per page
 */
export function getFilteredProducts({
    search = '',
    category = 'all',
    priceRange = [0, 2000],
    rating = 0,
    sortBy = 'default',
    page = 1,
    limit = 12
}) {
    let result = [...products];

    // Search query match
    if (search.trim() !== '') {
        const query = search.toLowerCase().trim();
        result = result.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.description.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query)
        );
    }

    // Category filter
    if (category !== 'all') {
        result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    // Price range filter
    const [minPrice, maxPrice] = priceRange;
    result = result.filter(p => p.price >= minPrice && p.price <= maxPrice);

    // Rating filter
    if (rating > 0) {
        result = result.filter(p => p.rating >= rating);
    }

    // Sorting
    if (sortBy === 'price-asc') {
        result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
        result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
        result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'name') {
        result.sort((a, b) => a.name.localeCompare(b.name));
    }

    // Pagination calculation
    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / limit) || 1;
    const currentPage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (currentPage - 1) * limit;
    const paginatedItems = result.slice(startIndex, startIndex + limit);

    return {
        products: paginatedItems,
        totalItems,
        totalPages,
        currentPage,
        limit
    };
}
