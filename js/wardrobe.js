// 虚拟衣柜管理模块
class WardrobeModule {
    constructor() {
        this.currentView = 'grid'; // grid, list
        this.currentCategory = 'all';
        this.sortBy = 'addTime'; // addTime, price, name
        this.items = [];
    }

    init() {
        this.bindEvents();
        this.loadWardrobeItems();
    }

    bindEvents() {
        // 视图切换
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('view-toggle')) {
                this.toggleView(e.target.dataset.view);
            } else if (e.target.classList.contains('category-filter')) {
                this.filterByCategory(e.target.dataset.category);
            } else if (e.target.classList.contains('sort-option')) {
                this.sortItems(e.target.dataset.sort);
            }
        });

        // 添加单品
        document.addEventListener('click', (e) => {
            if (e.target.id === 'addItemBtn') {
                this.showAddItemModal();
            } else if (e.target.id === 'saveItem') {
                this.saveItem();
            } else if (e.target.classList.contains('edit-item')) {
                this.editItem(e.target.dataset.itemId);
            } else if (e.target.classList.contains('delete-item')) {
                this.deleteItem(e.target.dataset.itemId);
            } else if (e.target.classList.contains('item-image')) {
                this.showItemDetails(e.target.dataset.itemId);
            }
        });

        // 搭配生成
        document.addEventListener('click', (e) => {
            if (e.target.id === 'generateOutfit') {
                this.generateOutfit();
            } else if (e.target.classList.contains('select-item')) {
                this.toggleItemSelection(e.target);
            }
        });

        // 搜索功能
        document.addEventListener('input', (e) => {
            if (e.target.id === 'wardrobeSearch') {
                this.searchItems(e.target.value);
            }
        });
    }

    loadWardrobeItems() {
        const user = window.app.currentUser;
        if (!user) {
            this.showEmptyState();
            return;
        }
        
        // 获取用户的衣柜数据
        let wardrobe = window.dataManager.getData('wardrobe') || [];
        let userWardrobe = wardrobe.filter(w => w.userId === user.id);
        
        // 获取单品数据
        let allItems = window.dataManager.getData('clothingItems') || [];
        
        // 合并数据
        this.items = userWardrobe.map(wardrobeItem => {
            const itemData = allItems.find(item => item.id === wardrobeItem.itemId) || {};
            return {
                ...wardrobeItem,
                ...itemData,
                isSelected: false
            };
        });
        
        this.renderItems();
    }

    showEmptyState() {
        const container = document.getElementById('wardrobeItems');
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="bi bi-wardrobe fs-1 text-muted"></i>
                <h5 class="text-muted mt-3">您的衣柜还是空的</h5>
                <p class="text-muted">登录后添加您的第一件单品吧！</p>
                <button class="btn btn-primary" onclick="app.showLoginModal()">
                    <i class="bi bi-box-arrow-in-right me-2"></i>立即登录
                </button>
            </div>
        `;
    }

    renderItems() {
        const container = document.getElementById('wardrobeItems');
        const filteredItems = this.getFilteredItems();
        
        if (filteredItems.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="bi bi-search fs-1 text-muted"></i>
                    <h5 class="text-muted mt-3">没有找到符合条件的单品</h5>
                    <p class="text-muted">尝试调整筛选条件或添加新单品</p>
                </div>
            `;
            return;
        }
        
        if (this.currentView === 'grid') {
            this.renderGridView(container, filteredItems);
        } else {
            this.renderListView(container, filteredItems);
        }
        
        this.updateStats();
    }

    renderGridView(container, items) {
        container.innerHTML = items.map(item => `
            <div class="col-lg-3 col-md-4 col-6 mb-4">
                <div class="wardrobe-item-card">
                    <div class="item-image-container">
                        <img src="${item.image}" class="item-image" alt="${item.name}" data-item-id="${item.id}">
                        <div class="item-overlay">
                            <button class="btn btn-light btn-sm edit-item" data-item-id="${item.id}">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-light btn-sm delete-item" data-item-id="${item.id}">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                    </div>
                    <div class="item-info">
                        <h6 class="item-name">${item.name}</h6>
                        <p class="item-category">${item.category}</p>
                        <div class="item-tags">
                            ${item.tags.map(tag => `<span class="item-tag">${tag}</span>`).join('')}
                        </div>
                        <div class="item-price">¥${item.price}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    renderListView(container, items) {
        container.innerHTML = `
            <div class="col-12">
                <div class="list-group">
                    ${items.map(item => `
                        <div class="list-group-item wardrobe-list-item">
                            <div class="row align-items-center">
                                <div class="col-auto">
                                    <img src="${item.image}" class="list-item-image" alt="${item.name}">
                                </div>
                                <div class="col">
                                    <h6 class="mb-1">${item.name}</h6>
                                    <p class="mb-1 text-muted">${item.category} - ${item.brand}</p>
                                    <div class="item-tags">
                                        ${item.tags.map(tag => `<span class="item-tag">${tag}</span>`).join('')}
                                    </div>
                                </div>
                                <div class="col-auto text-end">
                                    <div class="mb-2">
                                        <strong class="text-primary">¥${item.price}</strong>
                                    </div>
                                    <div class="btn-group btn-group-sm">
                                        <button class="btn btn-outline-primary edit-item" data-item-id="${item.id}">
                                            <i class="bi bi-pencil"></i>
                                        </button>
                                        <button class="btn btn-outline-danger delete-item" data-item-id="${item.id}">
                                            <i class="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    getFilteredItems() {
        let filtered = [...this.items];
        
        // 按分类筛选
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(item => item.category === this.currentCategory);
        }
        
        // 搜索筛选
        const searchTerm = document.getElementById('wardrobeSearch')?.value.toLowerCase() || '';
        if (searchTerm) {
            filtered = filtered.filter(item => 
                item.name.toLowerCase().includes(searchTerm) ||
                item.category.toLowerCase().includes(searchTerm) ||
                item.brand.toLowerCase().includes(searchTerm) ||
                item.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }
        
        // 排序
        filtered.sort((a, b) => {
            switch (this.sortBy) {
                case 'price':
                    return b.price - a.price;
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'addTime':
                default:
                    return new Date(b.addTime) - new Date(a.addTime);
            }
        });
        
        return filtered;
    }

    toggleView(view) {
        this.currentView = view;
        
        // 更新按钮状态
        document.querySelectorAll('.view-toggle').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        this.renderItems();
    }

    filterByCategory(category) {
        this.currentCategory = category;
        
        // 更新按钮状态
        document.querySelectorAll('.category-filter').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-category="${category}"]`).classList.add('active');
        
        this.renderItems();
    }

    sortItems(sortBy) {
        this.sortBy = sortBy;
        this.renderItems();
    }

    searchItems(searchTerm) {
        this.renderItems();
    }

    showAddItemModal() {
        const categories = ['上衣', '下装', '外套', '鞋子', '配饰', '包包'];
        const seasons = ['春季', '夏季', '秋季', '冬季'];
        const colors = ['黑色', '白色', '灰色', '蓝色', '红色', '粉色', '黄色', '绿色', '紫色', '棕色', '米色'];
        
        const modal = `
            <div class="modal fade" id="addItemModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">添加新单品</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="addItemForm">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">单品名称</label>
                                            <input type="text" class="form-control" id="itemName" required>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">分类</label>
                                            <select class="form-select" id="itemCategory" required>
                                                <option value="">请选择分类</option>
                                                ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                                            </select>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">品牌</label>
                                            <input type="text" class="form-control" id="itemBrand">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">价格</label>
                                            <input type="number" class="form-control" id="itemPrice" min="0" required>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="mb-3">
                                            <label class="form-label">颜色</label>
                                            <select class="form-select" id="itemColor" required>
                                                <option value="">请选择颜色</option>
                                                ${colors.map(color => `<option value="${color}">${color}</option>`).join('')}
                                            </select>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">适用季节</label>
                                            <div class="row">
                                                ${seasons.map(season => `
                                                    <div class="col-6">
                                                        <div class="form-check">
                                                            <input class="form-check-input" type="checkbox" name="itemSeasons" value="${season}" id="season${season}">
                                                            <label class="form-check-label" for="season${season}">${season}</label>
                                                        </div>
                                                    </div>
                                                `).join('')}
                                            </div>
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">标签</label>
                                            <input type="text" class="form-control" id="itemTags" placeholder="用逗号分隔，如：休闲，通勤，约会">
                                        </div>
                                        <div class="mb-3">
                                            <label class="form-label">图片链接</label>
                                            <input type="url" class="form-control" id="itemImage" placeholder="https://example.com/image.jpg">
                                        </div>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">备注</label>
                                    <textarea class="form-control" id="itemNotes" rows="2"></textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                            <button type="button" class="btn btn-primary" id="saveItem">
                                <i class="bi bi-plus-circle me-2"></i>添加单品
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // 移除已存在的模态框
        const existingModal = document.getElementById('addItemModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // 添加新模态框到页面
        document.body.insertAdjacentHTML('beforeend', modal);
        
        // 显示模态框
        const modalElement = new bootstrap.Modal(document.getElementById('addItemModal'));
        modalElement.show();
    }

    saveItem() {
        const user = window.app.currentUser;
        if (!user) {
            window.app.showNotification('请先登录', 'warning');
            return;
        }
        
        // 验证表单
        const form = document.getElementById('addItemForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        // 收集数据
        const seasons = Array.from(document.querySelectorAll('input[name="itemSeasons"]:checked')).map(cb => cb.value);
        const tags = document.getElementById('itemTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
        
        const newItem = {
            id: Date.now(),
            name: document.getElementById('itemName').value,
            category: document.getElementById('itemCategory').value,
            brand: document.getElementById('itemBrand').value,
            price: parseFloat(document.getElementById('itemPrice').value),
            color: document.getElementById('itemColor').value,
            seasons: seasons,
            tags: tags,
            image: document.getElementById('itemImage').value || 'https://via.placeholder.com/300x400?text=暂无图片',
            notes: document.getElementById('itemNotes').value,
            addTime: new Date().toISOString()
        };
        
        // 添加到全局单品数据
        let clothingItems = window.dataManager.getData('clothingItems') || [];
        clothingItems.push(newItem);
        window.dataManager.setData('clothingItems', clothingItems);
        
        // 添加到用户衣柜
        let wardrobe = window.dataManager.getData('wardrobe') || [];
        wardrobe.push({
            id: Date.now(),
            userId: user.id,
            itemId: newItem.id,
            addTime: new Date().toISOString()
        });
        window.dataManager.setData('wardrobe', wardrobe);
        
        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('addItemModal'));
        if (modal) {
            modal.hide();
        }
        
        window.app.showNotification('单品添加成功！', 'success');
        
        // 刷新显示
        this.loadWardrobeItems();
    }

    editItem(itemId) {
        window.app.showNotification('编辑功能开发中...', 'info');
    }

    deleteItem(itemId) {
        if (!confirm('确定要删除这个单品吗？')) {
            return;
        }
        
        const user = window.app.currentUser;
        if (!user) return;
        
        // 从衣柜中删除
        let wardrobe = window.dataManager.getData('wardrobe') || [];
        wardrobe = wardrobe.filter(w => !(w.userId === user.id && w.itemId === parseInt(itemId)));
        window.dataManager.setData('wardrobe', wardrobe);
        
        window.app.showNotification('单品已删除', 'success');
        this.loadWardrobeItems();
    }

    showItemDetails(itemId) {
        const item = this.items.find(item => item.id === parseInt(itemId));
        if (!item) return;
        
        const modal = `
            <div class="modal fade" id="itemDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${item.name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <img src="${item.image}" class="img-fluid rounded" alt="${item.name}">
                                </div>
                                <div class="col-md-6">
                                    <table class="table table-borderless">
                                        <tr>
                                            <td><strong>名称：</strong></td>
                                            <td>${item.name}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>分类：</strong></td>
                                            <td>${item.category}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>品牌：</strong></td>
                                            <td>${item.brand || '未知'}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>价格：</strong></td>
                                            <td><strong class="text-primary">¥${item.price}</strong></td>
                                        </tr>
                                        <tr>
                                            <td><strong>颜色：</strong></td>
                                            <td>${item.color}</td>
                                        </tr>
                                        <tr>
                                            <td><strong>季节：</strong></td>
                                            <td>${item.seasons.join('、')}</td>
                                        </tr>
                                        ${item.notes ? `
                                        <tr>
                                            <td><strong>备注：</strong></td>
                                            <td>${item.notes}</td>
                                        </tr>
                                        ` : ''}
                                    </table>
                                    
                                    <div class="mt-3">
                                        <strong>标签：</strong>
                                        <div class="item-tags mt-2">
                                            ${item.tags.map(tag => `<span class="item-tag">${tag}</span>`).join('')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                            <button type="button" class="btn btn-primary" onclick="wardrobeModule.selectItemForOutfit(${item.id})">
                                <i class="bi bi-check-circle me-2"></i>选择搭配
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // 移除已存在的模态框
        const existingModal = document.getElementById('itemDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // 添加新模态框到页面
        document.body.insertAdjacentHTML('beforeend', modal);
        
        // 显示模态框
        const modalElement = new bootstrap.Modal(document.getElementById('itemDetailsModal'));
        modalElement.show();
        
        // 模态框关闭后移除
        document.getElementById('itemDetailsModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    selectItemForOutfit(itemId) {
        // 关闭详情模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('itemDetailsModal'));
        if (modal) {
            modal.hide();
        }
        
        // 切换到搭配生成模式
        this.toggleOutfitGenerationMode();
        
        // 选中该单品
        const item = this.items.find(item => item.id === parseInt(itemId));
        if (item) {
            item.isSelected = true;
            this.renderItems();
        }
    }

    toggleOutfitGenerationMode() {
        // 切换到搭配生成模式
        const container = document.getElementById('wardrobeItems');
        container.innerHTML = `
            <div class="col-12">
                <div class="card mb-4">
                    <div class="card-body">
                        <h5 class="card-title">智能搭配生成</h5>
                        <p class="card-text text-muted">选择您的单品，我们将为您生成完美的搭配方案</p>
                        
                        <div class="row">
                            <div class="col-md-3">
                                <div class="mb-3">
                                    <label class="form-label">场合</label>
                                    <select class="form-select" id="outfitScene">
                                        <option value="">请选择场合</option>
                                        ${window.dataManager.getScenes().map(scene => 
                                            `<option value="${scene.id}">${scene.name}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="mb-3">
                                    <label class="form-label">风格</label>
                                    <select class="form-select" id="outfitStyle">
                                        <option value="">请选择风格</option>
                                        ${window.dataManager.getStyles().map(style => 
                                            `<option value="${style}">${style}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="mb-3">
                                    <label class="form-label">季节</label>
                                    <select class="form-select" id="outfitSeason">
                                        <option value="">请选择季节</option>
                                        <option value="春季">春季</option>
                                        <option value="夏季">夏季</option>
                                        <option value="秋季">秋季</option>
                                        <option value="冬季">冬季</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="mb-3">
                                    <label class="form-label">操作</label>
                                    <div class="d-grid">
                                        <button class="btn btn-primary" id="generateOutfit">
                                            <i class="bi bi-magic me-2"></i>生成搭配
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-3">
                            <h6>已选择单品：</h6>
                            <div id="selectedItems" class="selected-items-container">
                                ${this.items.filter(item => item.isSelected).map(item => `
                                    <div class="selected-item" data-item-id="${item.id}">
                                        <img src="${item.image}" alt="${item.name}">
                                        <span>${item.name}</span>
                                        <button class="btn btn-sm btn-outline-danger remove-item" data-item-id="${item.id}">
                                            <i class="bi bi-x"></i>
                                        </button>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="row">
                    ${this.items.filter(item => !item.isSelected).map(item => `
                        <div class="col-lg-2 col-md-3 col-4 mb-3">
                            <div class="wardrobe-item-card select-mode" onclick="wardrobeModule.toggleItemSelection(${item.id})">
                                <img src="${item.image}" class="item-image" alt="${item.name}">
                                <div class="item-name">${item.name}</div>
                                <div class="item-category">${item.category}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        // 绑定移除选中单品的事件
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const itemId = e.target.closest('.remove-item').dataset.itemId;
                this.toggleItemSelection(itemId);
            });
        });
    }

    toggleItemSelection(itemId) {
        const item = this.items.find(item => item.id === parseInt(itemId));
        if (item) {
            item.isSelected = !item.isSelected;
            this.toggleOutfitGenerationMode();
        }
    }

    generateOutfit() {
        const selectedItems = this.items.filter(item => item.isSelected);
        
        if (selectedItems.length === 0) {
            window.app.showNotification('请至少选择一件单品', 'warning');
            return;
        }
        
        const scene = document.getElementById('outfitScene').value;
        const style = document.getElementById('outfitStyle').value;
        const season = document.getElementById('outfitSeason').value;
        
        // 生成搭配建议
        const outfit = this.createOutfitFromItems(selectedItems, { scene, style, season });
        
        this.showGeneratedOutfit(outfit);
    }

    createOutfitFromItems(items, options) {
        const totalPrice = items.reduce((sum, item) => sum + item.price, 0);
        const categories = [...new Set(items.map(item => item.category))];
        
        return {
            id: Date.now(),
            name: `我的搭配 #${Date.now().toString().slice(-4)}`,
            description: `${categories.join(' + ')}的完美组合，适合${options.scene ? window.dataManager.getScenes().find(s => s.id == options.scene)?.name : '日常'}穿着`,
            image: this.generateOutfitImage(items),
            items: items,
            scene: options.scene || 'daily',
            style: options.style || 'casual',
            season: options.season || 'all',
            tags: [...new Set(items.flatMap(item => item.tags))],
            suitableBodyTypes: ['梨形', '苹果形', '沙漏形', '矩形'],
            suitableSkinColors: ['冷白皮', '暖白皮', '黄皮', '黑皮', '小麦色'],
            suitableSeasons: options.season ? [options.season] : ['春季', '夏季', '秋季', '冬季'],
            likes: 0,
            createTime: new Date().toISOString()
        };
    }

    generateOutfitImage(items) {
        // 简单的图片拼接逻辑（实际项目中可以使用更复杂的图片处理）
        if (items.length > 0) {
            return items[0].image; // 暂时返回第一个单品的图片
        }
        return 'https://via.placeholder.com/400x500?text=搭配预览';
    }

    showGeneratedOutfit(outfit) {
        const container = document.getElementById('wardrobeItems');
        container.innerHTML = `
            <div class="col-12">
                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0">搭配生成成功！</h5>
                    </div>
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-6">
                                <img src="${outfit.image}" class="img-fluid rounded" alt="${outfit.name}">
                            </div>
                            <div class="col-md-6">
                                <h6>${outfit.name}</h6>
                                <p class="text-muted">${outfit.description}</p>
                                
                                <div class="mb-3">
                                    <strong>单品清单：</strong>
                                    <ul class="list-unstyled mt-2">
                                        ${outfit.items.map(item => `
                                            <li class="d-flex align-items-center mb-2">
                                                <img src="${item.image}" class="item-thumb me-2" alt="${item.name}">
                                                <span>${item.name} - ¥${item.price}</span>
                                            </li>
                                        `).join('')}
                                    </ul>
                                </div>
                                
                                <div class="outfit-total mb-3 p-3 bg-light rounded">
                                    <div class="d-flex justify-content-between">
                                        <span>整套价格：</span>
                                        <strong class="text-primary">¥${outfit.items.reduce((sum, item) => sum + item.price, 0)}</strong>
                                    </div>
                                </div>
                                
                                <div class="mb-3">
                                    <strong>标签：</strong>
                                    <div class="item-tags mt-2">
                                        ${outfit.tags.map(tag => `<span class="item-tag">${tag}</span>`).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="text-center mt-4">
                            <button class="btn btn-primary me-2" onclick="wardrobeModule.saveOutfit(${JSON.stringify(outfit).replace(/"/g, '&quot;')})">
                                <i class="bi bi-save me-2"></i>保存搭配
                            </button>
                            <button class="btn btn-outline-secondary me-2" onclick="wardrobeModule.shareOutfit(${JSON.stringify(outfit).replace(/"/g, '&quot;')})">
                                <i class="bi bi-share me-2"></i>分享搭配
                            </button>
                            <button class="btn btn-outline-primary" onclick="wardrobeModule.loadWardrobeItems()">
                                <i class="bi bi-arrow-left me-2"></i>返回衣柜
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    saveOutfit(outfit) {
        const user = window.app.currentUser;
        if (!user) {
            window.app.showNotification('请先登录', 'warning');
            return;
        }
        
        // 保存到搭配方案
        let outfits = window.dataManager.getData('outfits') || [];
        outfits.push(outfit);
        window.dataManager.setData('outfits', outfits);
        
        window.app.showNotification('搭配已保存！', 'success');
        
        // 重置选择状态
        this.items.forEach(item => item.isSelected = false);
        this.loadWardrobeItems();
    }

    shareOutfit(outfit) {
        window.app.showNotification('分享功能开发中...', 'info');
    }

    updateStats() {
        const stats = {
            total: this.items.length,
            categories: {},
            totalValue: this.items.reduce((sum, item) => sum + item.price, 0)
        };
        
        // 统计各分类数量
        this.items.forEach(item => {
            stats.categories[item.category] = (stats.categories[item.category] || 0) + 1;
        });
        
        // 更新显示
        const statsContainer = document.getElementById('wardrobeStats');
        if (statsContainer) {
            statsContainer.innerHTML = `
                <div class="row text-center">
                    <div class="col-4">
                        <div class="stat-item">
                            <div class="stat-number">${stats.total}</div>
                            <div class="stat-label">总单品</div>
                        </div>
                    </div>
                    <div class="col-4">
                        <div class="stat-item">
                            <div class="stat-number">¥${stats.totalValue.toLocaleString()}</div>
                            <div class="stat-label">总价值</div>
                        </div>
                    </div>
                    <div class="col-4">
                        <div class="stat-item">
                            <div class="stat-number">${Object.keys(stats.categories).length}</div>
                            <div class="stat-label">分类数</div>
                        </div>
                    </div>
                </div>
            `;
        }
    }
}

// 创建全局衣柜模块实例
window.wardrobeModule = new WardrobeModule();