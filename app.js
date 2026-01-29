// ===== Global State =====
let allProducts = [];
let filteredProducts = [];
let currentCategory = 'all';
let currentSearchTerm = '';
let currentSort = 'default';

// ===== DOM Elements =====
const productsGrid = document.getElementById('productsGrid');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const productCount = document.getElementById('productCount');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const navButtons = document.querySelectorAll('.nav-btn');
const modal = document.getElementById('productModal');
const modalOverlay = modal.querySelector('.modal-overlay');
const modalClose = modal.querySelector('.modal-close');

// ===== Load Data =====
async function loadProducts() {
    try {
        showLoading();
        
        // Fetch data from db.json
        const response = await fetch('db.json');
        
        if (!response.ok) {
            throw new Error('Không thể tải dữ liệu');
        }
        
        allProducts = await response.json();
        filteredProducts = [...allProducts];
        
        hideLoading();
        renderProducts();
        updateProductCount();
        
    } catch (error) {
        console.error('Lỗi khi tải sản phẩm:', error);
        hideLoading();
        showError(error.message);
    }
}

// ===== Show/Hide States =====
function showLoading() {
    loadingState.style.display = 'flex';
    productsGrid.style.display = 'none';
    emptyState.style.display = 'none';
}

function hideLoading() {
    loadingState.style.display = 'none';
}

function showError(message) {
    productsGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
            <h2 style="color: #f5576c; margin-bottom: 12px;">⚠️ Lỗi</h2>
            <p style="color: var(--text-secondary);">${message}</p>
        </div>
    `;
    productsGrid.style.display = 'grid';
}

// ===== Render Products =====
function renderProducts() {
    if (filteredProducts.length === 0) {
        productsGrid.style.display = 'none';
        emptyState.style.display = 'flex';
        return;
    }
    
    emptyState.style.display = 'none';
    productsGrid.style.display = 'grid';
    
    productsGrid.innerHTML = filteredProducts.map(product => `
        <div class="product-card" onclick="openProductModal(${product.id})">
            <div class="product-image">
                <img src="${product.images[0]}" 
                     alt="${product.title}"
                     onerror="this.src='https://placehold.co/600x400/1a1a2e/667eea?text=No+Image'">
                <div class="product-category">${product.category.name}</div>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <div class="product-price">$${product.price}</div>
                    <div class="product-id">ID: ${product.id}</div>
                </div>
            </div>
        </div>
    `).join('');
}

// ===== Filter Products =====
function filterProducts() {
    filteredProducts = allProducts.filter(product => {
        // Category filter
        const categoryMatch = currentCategory === 'all' || 
                            product.category.name === currentCategory;
        
        // Search filter
        const searchMatch = currentSearchTerm === '' || 
                          product.title.toLowerCase().includes(currentSearchTerm.toLowerCase()) ||
                          product.description.toLowerCase().includes(currentSearchTerm.toLowerCase());
        
        return categoryMatch && searchMatch;
    });
    
    // Apply sorting
    sortProducts();
    
    renderProducts();
    updateProductCount();
}

// ===== Sort Products =====
function sortProducts() {
    switch (currentSort) {
        case 'price-asc':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-desc':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name-asc':
            filteredProducts.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'name-desc':
            filteredProducts.sort((a, b) => b.title.localeCompare(a.title));
            break;
        default:
            // Default order (by ID)
            filteredProducts.sort((a, b) => a.id - b.id);
    }
}

// ===== Update Product Count =====
function updateProductCount() {
    const count = filteredProducts.length;
    const total = allProducts.length;
    productCount.textContent = `Hiển thị ${count} / ${total} sản phẩm`;
}

// ===== Category Filter =====
navButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Update active state
        navButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Update category
        currentCategory = button.dataset.category;
        
        // Filter and render
        filterProducts();
    });
});

// ===== Search =====
let searchTimeout;
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    
    searchTimeout = setTimeout(() => {
        currentSearchTerm = e.target.value.trim();
        filterProducts();
    }, 300); // Debounce 300ms
});

// ===== Sort =====
sortSelect.addEventListener('change', (e) => {
    currentSort = e.target.value;
    filterProducts();
});

// ===== Product Modal =====
function openProductModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    
    if (!product) return;
    
    // Populate modal
    document.getElementById('modalImage').src = product.images[0];
    document.getElementById('modalImage').alt = product.title;
    document.getElementById('modalCategory').textContent = product.category.name;
    document.getElementById('modalTitle').textContent = product.title;
    document.getElementById('modalPrice').textContent = `$${product.price}`;
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalId').textContent = product.id;
    document.getElementById('modalSlug').textContent = product.slug || 'N/A';
    
    // Show modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProductModal() {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

// Modal close events
modalClose.addEventListener('click', closeProductModal);
modalOverlay.addEventListener('click', closeProductModal);

// Close modal on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeProductModal();
    }
});

// Prevent modal content click from closing modal
modal.querySelector('.modal-content').addEventListener('click', (e) => {
    e.stopPropagation();
});

// ===== Image Error Handling =====
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        e.target.src = 'https://placehold.co/600x400/1a1a2e/667eea?text=No+Image';
    }
}, true);

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});

// Make openProductModal globally accessible
window.openProductModal = openProductModal;
