


// ===== Global State =====
let allProducts = [];
let filteredProducts = [];
let allComments = []; // Mock comments data
let currentCategory = 'all';
let currentSearchTerm = '';
let currentSort = 'default';
let currentView = 'products'; // 'products' or 'comments'

// ===== DOM Elements =====
const tableContainer = document.getElementById('tableContainer');
const productsTableBody = document.getElementById('productsTableBody');
const commentsContainer = document.getElementById('commentsContainer');
const commentsTableBody = document.getElementById('commentsTableBody');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const productCount = document.getElementById('productCount');
const totalCount = document.getElementById('totalCount');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const sortSelect = document.getElementById('sortSelect');

// Bootstrap Modals
let productModalInstance;
let editProductModalInstance;
let commentModalInstance;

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
        
        // Initialize mock comments if empty
        if (allComments.length === 0) {
            initMockComments();
        }
        
        filteredProducts = [...allProducts];
        
        hideLoading();
        renderTable();
        updateProductCount();
        
    } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        hideLoading();
        showError(error.message);
    }
}

function initMockComments() {
    // Generate some mock comments based on loaded products
    allComments = [
        { id: 1, content: "Sản phẩm rất tốt!", productId: 160, user: "Nguyen Van A" },
        { id: 2, content: "Giao hàng hơi chậm", productId: 187, user: "Tran Thi B" },
        { id: 3, content: "Chất lượng tuyệt vời", productId: 188, user: "Le Van C" }
    ];
}

// ===== View Switching =====
function switchView(view) {
    currentView = view;
    document.getElementById('btnShowProducts').classList.toggle('active', view === 'products');
    document.getElementById('btnShowComments').classList.toggle('active', view === 'comments');
    
    // Toggle Search/Filter visibility section based on view if needed
    // For now keep them but they only affect products
    
    if (view === 'products') {
        tableContainer.style.display = 'none'; // Will be shown by renderTable
        commentsContainer.style.display = 'none';
        renderTable();
    } else {
        tableContainer.style.display = 'none';
        commentsContainer.style.display = 'block';
        emptyState.style.display = 'none';
        renderCommentsTable();
    }
}

// ===== Show/Hide States =====
function showLoading() {
    loadingState.style.display = 'block';
    tableContainer.style.display = 'none';
    commentsContainer.style.display = 'none';
    emptyState.style.display = 'none';
}

function hideLoading() {
    loadingState.style.display = 'none';
}

function showError(message) {
    if (currentView === 'products') {
        tableContainer.innerHTML = `
            <div class="alert alert-danger m-4" role="alert">
                <h4 class="alert-heading"><i class="bi bi-exclamation-triangle"></i> Lỗi!</h4>
                <p>${message}</p>
            </div>
        `;
        tableContainer.style.display = 'block';
    }
}

// ===== Render Table (Products) =====
function renderTable() {
    if (currentView !== 'products') return;

    if (filteredProducts.length === 0) {
        tableContainer.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    tableContainer.style.display = 'block';
    
    productsTableBody.innerHTML = filteredProducts.map(product => {
        // STYLE FOR SOFT DELETED ITEMS
        const isDeleted = product.isDeleted === true;
        const rowClass = isDeleted ? 'table-secondary text-decoration-line-through opacity-50' : '';
        const statusBadge = isDeleted ? '<span class="badge bg-danger ms-2">Đã xóa</span>' : '';
        
        // Action buttons logic
        const deleteBtn = isDeleted 
            ? `<button class="btn btn-sm btn-success btn-action" onclick="restoreProduct('${product.id}')" title="Khôi phục"><i class="bi bi-arrow-counterclockwise"></i></button>`
            : `<button class="btn btn-sm btn-danger btn-action" onclick="deleteProduct('${product.id}')" title="Xóa"><i class="bi bi-trash"></i></button>`;

        return `
        <tr class="${rowClass}">
            <td><strong>#${product.id}</strong></td>
            <td>
                <img src="${product.images[0]}" 
                     alt="${product.title}"
                     class="product-img"
                     onerror="this.src='https://placehold.co/80x80/667eea/ffffff?text=No+Image'">
            </td>
            <td>
                <div class="product-title">${product.title} ${statusBadge}</div>
            </td>
            <td>
                <p class="product-description">${product.description}</p>
            </td>
            <td>
                <span class="badge bg-info category-badge">${product.category?.name || 'Uncategorized'}</span>
            </td>
            <td>
                <span class="price-badge">$${product.price}</span>
            </td>
            <td>
                <button class="btn btn-sm btn-primary btn-action me-1" onclick="viewProduct('${product.id}')" title="Xem chi tiết">
                    <i class="bi bi-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning btn-action me-1" onclick="openEditModal('${product.id}')" title="Chỉnh sửa" ${isDeleted ? 'disabled' : ''}>
                    <i class="bi bi-pencil"></i>
                </button>
                ${deleteBtn}
            </td>
        </tr>
    `}).join('');
}

// ===== Render Comments Table =====
function renderCommentsTable() {
    if (currentView !== 'comments') return;
    
    const commentsList = commentsTableBody;
    
    if (allComments.length === 0) {
        commentsList.innerHTML = '<tr><td colspan="5" class="text-center py-4">Chưa có bình luận nào</td></tr>';
        return;
    }

    commentsList.innerHTML = allComments.map(comment => {
        const product = allProducts.find(p => p.id == comment.productId);
        const productName = product ? product.title : `<span class="text-muted">Sản phẩm #${comment.productId} (Không tìm thấy)</span>`;
        
        return `
        <tr>
            <td>#${comment.id}</td>
            <td>${comment.content}</td>
            <td>${productName}</td>
            <td><strong>${comment.user}</strong></td>
            <td>
                 <button class="btn btn-sm btn-warning btn-action me-1" onclick="editComment(${comment.id})">
                    <i class="bi bi-pencil"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-action" onclick="deleteComment(${comment.id})">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `}).join('');
}

// ===== Product Logic (Add/Edit/Delete) =====

// SOFT DELETE
function deleteProduct(id) {
    // Find plain ID match (loose equality for string/number mix)
    const product = allProducts.find(p => p.id == id);
    if (product) {
        if (confirm(`Bạn có chắc muốn xóa mềm sản phẩm "${product.title}"?`)) {
            product.isDeleted = true;
            filterProducts(); // Re-render
            updateProductCount();
        }
    }
}

// RESTORE
function restoreProduct(id) {
    const product = allProducts.find(p => p.id == id);
    if (product) {
        product.isDeleted = false;
        filterProducts();
        updateProductCount();
    }
}

// OPEN ADD MODAL
function openAddModal() {
    document.getElementById('editModalTitle').textContent = "Thêm sản phẩm mới";
    document.getElementById('editProductId').value = "";
    document.getElementById('productForm').reset();
    
    if (!editProductModalInstance) {
        editProductModalInstance = new bootstrap.Modal(document.getElementById('editProductModal'));
    }
    editProductModalInstance.show();
}

// OPEN EDIT MODAL
function openEditModal(id) {
    const product = allProducts.find(p => p.id == id);
    if (!product) return;

    document.getElementById('editModalTitle').textContent = "Chỉnh sửa sản phẩm";
    document.getElementById('editProductId').value = product.id;
    document.getElementById('editTitle').value = product.title;
    document.getElementById('editPrice').value = product.price;
    document.getElementById('editCategory').value = product.category?.name || 'Miscellaneous';
    document.getElementById('editImage').value = product.images[0] || '';
    document.getElementById('editDescription').value = product.description;

    if (!editProductModalInstance) {
        editProductModalInstance = new bootstrap.Modal(document.getElementById('editProductModal'));
    }
    editProductModalInstance.show();
}

// SAVE PRODUCT (AUTO ID LOGIC)
function saveProduct() {
    const id = document.getElementById('editProductId').value;
    const title = document.getElementById('editTitle').value;
    const price = parseFloat(document.getElementById('editPrice').value);
    const categoryName = document.getElementById('editCategory').value;
    const image = document.getElementById('editImage').value || 'https://placehold.co/600x400';
    const description = document.getElementById('editDescription').value;

    if (!title || isNaN(price)) {
        alert("Vui lòng nhập tên và giá hợp lệ!");
        return;
    }

    if (id) {
        // UPDATE existing
        const product = allProducts.find(p => p.id == id);
        if (product) {
            product.title = title;
            product.price = price;
            product.category = { ...product.category, name: categoryName };
            product.images = [image];
            product.description = description;
        }
    } else {
        // CREATE NEW - Auto Increment String ID
        // Logic: maxId + 1
        const maxId = allProducts.reduce((max, p) => {
            const pid = parseInt(p.id);
            return !isNaN(pid) && pid > max ? pid : max;
        }, 0);
        
        const newId = (maxId + 1).toString(); // ID AS STRING
        
        const newProduct = {
            id: newId, // String ID
            title: title,
            price: price,
            description: description,
            category: {
                id: Math.floor(Math.random() * 100), // Random cat ID
                name: categoryName,
                image: image
            },
            images: [image],
            creationAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isDeleted: false
        };
        
        allProducts.push(newProduct);
    }

    // Refresh view
    if (editProductModalInstance) editProductModalInstance.hide();
    filteredProducts = [...allProducts]; // Reset filter
    currentSearchTerm = ''; // Clear search
    searchInput.value = '';
    
    // Maintain category filter if set, otherwise reset
    if (currentCategory !== 'all') {
       filterProducts();
    } else {
       renderTable();
       updateProductCount();
    }
}

// ===== Filter Products =====
function filterProducts() {
    filteredProducts = allProducts.filter(product => {
        // Category filter
        const categoryMatch = currentCategory === 'all' || 
                            product.category?.name === currentCategory;
        
        // Search filter
        const term = currentSearchTerm.toLowerCase();
        const searchMatch = currentSearchTerm === '' || 
                          product.title.toLowerCase().includes(term) ||
                          product.description.toLowerCase().includes(term);
        
        return categoryMatch && searchMatch;
    });
    
    // Apply sorting
    sortProducts();
    
    renderTable();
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
            // Default order (by ID) - parse int for correct sorting
            filteredProducts.sort((a, b) => parseInt(a.id) - parseInt(b.id));
    }
}

// ===== Update Product Count =====
function updateProductCount() {
    const count = filteredProducts.length;
    const total = allProducts.length;
    productCount.textContent = `Hiển thị ${count} / ${total} sản phẩm`;
    if (totalCount) totalCount.textContent = `${total} sản phẩm`;
}

// ===== Event Handlers using onchange =====
function handleSearchChange() {
    currentSearchTerm = searchInput.value.trim();
    filterProducts();
}

function handleCategoryChange() {
    currentCategory = categoryFilter.value;
    filterProducts();
}

function handleSortChange() {
    currentSort = sortSelect.value;
    filterProducts();
}

// ===== Comments CRUD Logic =====
function openAddCommentModal() {
    document.getElementById('commentModalTitle').textContent = "Thêm bình luận mới";
    document.getElementById('editCommentId').value = "";
    document.getElementById('commentForm').reset();
    
    // Populate Product Select
    const productSelect = document.getElementById('commentProduct');
    productSelect.innerHTML = allProducts
        .filter(p => !p.isDeleted) // Only allow commenting on active products
        .map(p => `<option value="${p.id}">${p.title} (#${p.id})</option>`)
        .join('');
        
    if (!commentModalInstance) {
        commentModalInstance = new bootstrap.Modal(document.getElementById('commentModal'));
    }
    commentModalInstance.show();
}

function editComment(id) {
    const comment = allComments.find(c => c.id == id);
    if (!comment) return;
    
    document.getElementById('commentModalTitle').textContent = "Sửa bình luận";
    document.getElementById('editCommentId').value = comment.id;
    
    // Populate select
    const productSelect = document.getElementById('commentProduct');
    productSelect.innerHTML = allProducts
        .map(p => `<option value="${p.id}" ${p.id == comment.productId ? 'selected' : ''}>${p.title}</option>`)
        .join('');
        
    document.getElementById('commentUser').value = comment.user;
    document.getElementById('commentContent').value = comment.content;
    
    if (!commentModalInstance) {
        commentModalInstance = new bootstrap.Modal(document.getElementById('commentModal'));
    }
    commentModalInstance.show();
}

function deleteComment(id) {
    if(confirm('Bạn có chắc muốn xóa bình luận này?')) {
        allComments = allComments.filter(c => c.id != id);
        renderCommentsTable();
    }
}

function saveComment() {
    const id = document.getElementById('editCommentId').value;
    const productId = document.getElementById('commentProduct').value;
    const user = document.getElementById('commentUser').value;
    const content = document.getElementById('commentContent').value;
    
    if (!user || !content) {
        alert("Vui lòng nhập đầy đủ thông tin");
        return;
    }
    
    if (id) {
        // Update
        const comment = allComments.find(c => c.id == id);
        if (comment) {
            comment.productId = productId;
            comment.user = user;
            comment.content = content;
        }
    } else {
        // Create
        const newId = allComments.length > 0 ? Math.max(...allComments.map(c => c.id)) + 1 : 1;
        allComments.push({
            id: newId,
            productId: productId,
            user: user,
            content: content
        });
    }
    
    if (commentModalInstance) commentModalInstance.hide();
    renderCommentsTable();
}

// ===== Product Modal =====
function viewProduct(productId) {
    // Loose equality for string/number IDs
    const product = allProducts.find(p => p.id == productId);
    
    if (!product) return;
    
    // Populate modal
    document.getElementById('modalImage').src = product.images[0];
    document.getElementById('modalImage').alt = product.title;
    document.getElementById('modalCategory').textContent = product.category?.name || 'Category';
    document.getElementById('modalProductTitle').textContent = product.title;
    document.getElementById('modalPrice').textContent = `$${product.price}`;
    document.getElementById('modalDescription').textContent = product.description;
    document.getElementById('modalId').textContent = product.id;
    document.getElementById('modalSlug').textContent = product.slug || 'N/A';
    
    // Setup Edit Button
    const editBtn = document.getElementById('modalEditBtn');
    editBtn.onclick = () => switchToEdit(product.id);
    // Disable edit if deleted
    editBtn.disabled = product.isDeleted === true;
    
    // Show Bootstrap modal
    if (!productModalInstance) {
        productModalInstance = new bootstrap.Modal(document.getElementById('productModal'));
    }
    productModalInstance.show();
}

function switchToEdit(id) {
    // Hide view modal
    if (productModalInstance) {
        productModalInstance.hide();
    }
    // Open edit modal
    // Small timeout to allow transition smooth
    setTimeout(() => {
        openEditModal(id);
    }, 300);
}

// ===== Image Error Handling =====
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        e.target.src = 'https://placehold.co/80x80/667eea/ffffff?text=No+Image';
    }
}, true);

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});

// Make functions globally accessible
window.handleSearchChange = handleSearchChange;
window.handleCategoryChange = handleCategoryChange;
window.handleSortChange = handleSortChange;
window.viewProduct = viewProduct;
window.switchView = switchView;
window.openAddModal = openAddModal;
window.openEditModal = openEditModal;
window.saveProduct = saveProduct;
window.deleteProduct = deleteProduct;
window.restoreProduct = restoreProduct;
window.openAddCommentModal = openAddCommentModal;
window.editComment = editComment;
window.deleteComment = deleteComment;
window.saveComment = saveComment;
