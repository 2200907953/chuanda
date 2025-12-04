// 场景化搭配推荐模块
class RecommendationModule {
    constructor() {
        this.currentRecommendations = [];
        this.filters = {
            scene: 'all',
            style: 'all',
            budget: 'all',
            season: 'all'
        };
    }

    init() {
        this.bindEvents();
        this.loadRecommendations();
    }

    bindEvents() {
        // 筛选器事件
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('filter-select')) {
                this.updateFilter(e.target.id, e.target.value);
            }
        });

        // 收藏和点赞事件
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('like-btn')) {
                this.toggleLike(e.target);
            } else if (e.target.classList.contains('favorite-btn')) {
                this.toggleFavorite(e.target);
            } else if (e.target.classList.contains('try-btn')) {
                this.showTryOnModal(e.target.dataset.outfitId);
            }
        });

        // 刷新推荐
        document.addEventListener('click', (e) => {
            if (e.target.id === 'refreshRecommendations') {
                this.refreshRecommendations();
            }
        });
    }

    updateFilter(filterType, value) {
        this.filters[filterType] = value;
        this.loadRecommendations();
    }

    loadRecommendations() {
        let recommendations = this.generateRecommendations();
        this.currentRecommendations = recommendations;
        this.renderRecommendations(recommendations);
    }

    generateRecommendations() {
        const user = window.app.currentUser;
        const userPortrait = this.getUserPortrait();
        
        // 获取所有搭配方案
        let allOutfits = window.dataManager.getData('outfits') || [];
        
        // 根据用户画像进行个性化推荐
        let personalizedOutfits = this.personalizeOutfits(allOutfits, userPortrait);
        
        // 应用筛选器
        let filteredOutfits = this.applyFilters(personalizedOutfits);
        
        // 排序（综合评分）
        let sortedOutfits = this.sortOutfits(filteredOutfits, userPortrait);
        
        return sortedOutfits.slice(0, 12); // 返回前12个推荐
    }

    getUserPortrait() {
        if (!window.app.currentUser) return null;
        
        const portraits = window.dataManager.getData('stylePortraits') || [];
        return portraits.find(p => p.userId === window.app.currentUser.id);
    }

    personalizeOutfits(outfits, portrait) {
        if (!portrait) return outfits;
        
        return outfits.map(outfit => {
            let score = 0;
            
            // 风格匹配度
            if (portrait.stylePreference && portrait.stylePreference.length > 0) {
                const styleMatch = portrait.stylePreference.some(style => 
                    outfit.tags.includes(style)
                );
                if (styleMatch) score += 30;
            }
            
            // 场景匹配度
            if (portrait.scene && outfit.scene === portrait.scene) {
                score += 25;
            }
            
            // 体型适配度
            if (portrait.bodyType && outfit.suitableBodyTypes.includes(portrait.bodyType)) {
                score += 20;
            }
            
            // 肤色适配度
            if (portrait.skinColor && outfit.suitableSkinColors.includes(portrait.skinColor)) {
                score += 15;
            }
            
            // 预算匹配度
            if (portrait.budget) {
                const budgetRange = portrait.budget.split('-').map(b => parseInt(b));
                const outfitPrice = this.calculateOutfitPrice(outfit);
                
                if (budgetRange.length === 2) {
                    if (outfitPrice >= budgetRange[0] && outfitPrice <= budgetRange[1]) {
                        score += 10;
                    }
                } else if (portrait.budget === '800+' && outfitPrice >= 800) {
                    score += 10;
                }
            }
            
            // 用户行为偏好（基于历史互动）
            score += this.getUserBehaviorScore(outfit);
            
            outfit.recommendationScore = score;
            return outfit;
        });
    }

    applyFilters(outfits) {
        return outfits.filter(outfit => {
            // 场景筛选
            if (this.filters.scene !== 'all' && outfit.scene !== this.filters.scene) {
                return false;
            }
            
            // 风格筛选
            if (this.filters.style !== 'all' && !outfit.tags.includes(this.filters.style)) {
                return false;
            }
            
            // 季节筛选
            if (this.filters.season !== 'all' && !outfit.suitableSeasons.includes(this.filters.season)) {
                return false;
            }
            
            // 预算筛选
            if (this.filters.budget !== 'all') {
                const outfitPrice = this.calculateOutfitPrice(outfit);
                const budgetRange = this.filters.budget.split('-').map(b => parseInt(b));
                
                if (budgetRange.length === 2) {
                    if (outfitPrice < budgetRange[0] || outfitPrice > budgetRange[1]) {
                        return false;
                    }
                } else if (this.filters.budget === '800+' && outfitPrice < 800) {
                    return false;
                }
            }
            
            return true;
        });
    }

    sortOutfits(outfits, portrait) {
        return outfits.sort((a, b) => {
            // 主要按推荐分数排序
            const scoreDiff = (b.recommendationScore || 0) - (a.recommendationScore || 0);
            if (scoreDiff !== 0) return scoreDiff;
            
            // 次要按点赞数排序
            return (b.likes || 0) - (a.likes || 0);
        });
    }

    calculateOutfitPrice(outfit) {
        return outfit.items.reduce((total, item) => {
            return total + (item.price || 0);
        }, 0);
    }

    getUserBehaviorScore(outfit) {
        const user = window.app.currentUser;
        if (!user) return 0;
        
        let score = 0;
        
        // 检查是否收藏过类似风格
        const favorites = window.dataManager.getData('favorites') || [];
        const userFavorites = favorites.filter(f => f.userId === user.id);
        
        userFavorites.forEach(fav => {
            const favOutfit = window.dataManager.getData('outfits').find(o => o.id === fav.outfitId);
            if (favOutfit && this.hasSimilarStyle(outfit, favOutfit)) {
                score += 5;
            }
        });
        
        // 检查是否点赞过类似风格
        const likes = window.dataManager.getData('likes') || [];
        const userLikes = likes.filter(l => l.userId === user.id);
        
        userLikes.forEach(like => {
            const likedOutfit = window.dataManager.getData('outfits').find(o => o.id === like.outfitId);
            if (likedOutfit && this.hasSimilarStyle(outfit, likedOutfit)) {
                score += 3;
            }
        });
        
        return score;
    }

    hasSimilarStyle(outfit1, outfit2) {
        return outfit1.tags.some(tag => outfit2.tags.includes(tag));
    }

    renderRecommendations(recommendations) {
        const container = document.getElementById('recommendationsContainer');
        
        if (recommendations.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center py-5">
                    <i class="bi bi-search fs-1 text-muted"></i>
                    <h5 class="text-muted mt-3">暂无符合条件的搭配推荐</h5>
                    <p class="text-muted">尝试调整筛选条件或创建穿搭画像</p>
                    <button class="btn btn-primary" onclick="app.showPage('diagnosis')">
                        <i class="bi bi-person-plus me-2"></i>创建穿搭画像
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = recommendations.map(outfit => this.renderOutfitCard(outfit)).join('');
    }

    renderOutfitCard(outfit) {
        const user = window.app.currentUser;
        const isLiked = user && this.isOutfitLiked(outfit.id, user.id);
        const isFavorited = user && this.isOutfitFavorited(outfit.id, user.id);
        
        return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card outfit-card h-100">
                    <div class="outfit-image-container">
                        <img src="${outfit.image}" class="card-img-top" alt="${outfit.name}">
                        <div class="outfit-overlay">
                            <button class="btn btn-light btn-sm try-btn" data-outfit-id="${outfit.id}">
                                <i class="bi bi-magic"></i> 试穿
                            </button>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h6 class="card-title mb-0">${outfit.name}</h6>
                            <div class="outfit-score">
                                <i class="bi bi-star-fill text-warning"></i>
                                <span>${outfit.recommendationScore || 0}</span>
                            </div>
                        </div>
                        
                        <p class="card-text text-muted small">${outfit.description}</p>
                        
                        <div class="outfit-tags mb-3">
                            ${outfit.tags.map(tag => `<span class="badge bg-light text-dark me-1">${tag}</span>`).join('')}
                        </div>
                        
                        <div class="outfit-items mb-3">
                            <small class="text-muted">包含单品：</small>
                            <div class="d-flex flex-wrap gap-1 mt-1">
                                ${outfit.items.slice(0, 3).map(item => 
                                    `<span class="item-tag">${item.name}</span>`
                                ).join('')}
                                ${outfit.items.length > 3 ? `<span class="item-tag">+${outfit.items.length - 3}</span>` : ''}
                            </div>
                        </div>
                        
                        <div class="outfit-price mb-3">
                            <strong>¥${this.calculateOutfitPrice(outfit)}</strong>
                            <small class="text-muted">/ 整套</small>
                        </div>
                        
                        <div class="outfit-actions d-flex justify-content-between align-items-center">
                            <div class="d-flex gap-2">
                                <button class="btn btn-sm ${isLiked ? 'btn-danger' : 'btn-outline-danger'} like-btn" 
                                        data-outfit-id="${outfit.id}">
                                    <i class="bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'}"></i>
                                    <span>${outfit.likes || 0}</span>
                                </button>
                                <button class="btn btn-sm ${isFavorited ? 'btn-warning' : 'btn-outline-warning'} favorite-btn" 
                                        data-outfit-id="${outfit.id}">
                                    <i class="bi ${isFavorited ? 'bi-star-fill' : 'bi-star'}"></i>
                                </button>
                            </div>
                            <button class="btn btn-primary btn-sm" onclick="recommendationModule.viewOutfitDetails(${outfit.id})">
                                <i class="bi bi-eye me-1"></i>详情
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    isOutfitLiked(outfitId, userId) {
        const likes = window.dataManager.getData('likes') || [];
        return likes.some(like => like.outfitId === outfitId && like.userId === userId);
    }

    isOutfitFavorited(outfitId, userId) {
        const favorites = window.dataManager.getData('favorites') || [];
        return favorites.some(fav => fav.outfitId === outfitId && fav.userId === userId);
    }

    toggleLike(button) {
        const user = window.app.currentUser;
        if (!user) {
            window.app.showNotification('请先登录', 'warning');
            return;
        }
        
        const outfitId = parseInt(button.dataset.outfitId);
        const likes = window.dataManager.getData('likes') || [];
        const outfit = window.dataManager.getData('outfits').find(o => o.id === outfitId);
        
        const existingLike = likes.find(like => like.outfitId === outfitId && like.userId === user.id);
        
        if (existingLike) {
            // 取消点赞
            const index = likes.indexOf(existingLike);
            likes.splice(index, 1);
            outfit.likes = Math.max(0, (outfit.likes || 0) - 1);
            
            button.classList.remove('btn-danger');
            button.classList.add('btn-outline-danger');
            button.querySelector('i').classList.remove('bi-heart-fill');
            button.querySelector('i').classList.add('bi-heart');
        } else {
            // 点赞
            likes.push({
                id: Date.now(),
                outfitId: outfitId,
                userId: user.id,
                createTime: new Date().toISOString()
            });
            outfit.likes = (outfit.likes || 0) + 1;
            
            button.classList.remove('btn-outline-danger');
            button.classList.add('btn-danger');
            button.querySelector('i').classList.remove('bi-heart');
            button.querySelector('i').classList.add('bi-heart-fill');
        }
        
        window.dataManager.setData('likes', likes);
        window.dataManager.updateData('outfits', outfit);
        
        // 更新点赞数显示
        button.querySelector('span').textContent = outfit.likes || 0;
        
        window.app.showNotification(existingLike ? '已取消点赞' : '点赞成功', 'success');
    }

    toggleFavorite(button) {
        const user = window.app.currentUser;
        if (!user) {
            window.app.showNotification('请先登录', 'warning');
            return;
        }
        
        const outfitId = parseInt(button.dataset.outfitId);
        const favorites = window.dataManager.getData('favorites') || [];
        
        const existingFavorite = favorites.find(fav => fav.outfitId === outfitId && fav.userId === user.id);
        
        if (existingFavorite) {
            // 取消收藏
            const index = favorites.indexOf(existingFavorite);
            favorites.splice(index, 1);
            
            button.classList.remove('btn-warning');
            button.classList.add('btn-outline-warning');
            button.querySelector('i').classList.remove('bi-star-fill');
            button.querySelector('i').classList.add('bi-star');
            
            window.app.showNotification('已取消收藏', 'success');
        } else {
            // 收藏
            favorites.push({
                id: Date.now(),
                outfitId: outfitId,
                userId: user.id,
                createTime: new Date().toISOString()
            });
            
            button.classList.remove('btn-outline-warning');
            button.classList.add('btn-warning');
            button.querySelector('i').classList.remove('bi-star');
            button.querySelector('i').classList.add('bi-star-fill');
            
            window.app.showNotification('收藏成功', 'success');
        }
        
        window.dataManager.setData('favorites', favorites);
    }

    showTryOnModal(outfitId) {
        const outfit = window.dataManager.getData('outfits').find(o => o.id === parseInt(outfitId));
        if (!outfit) return;
        
        const modal = `
            <div class="modal fade" id="tryOnModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">虚拟试穿 - ${outfit.name}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="try-on-preview">
                                        <img src="${outfit.image}" class="img-fluid" alt="${outfit.name}">
                                        <div class="try-on-overlay">
                                            <div class="text-center">
                                                <i class="bi bi-body-text fs-1 text-primary"></i>
                                                <p class="mt-2">虚拟试穿预览</p>
                                                <small class="text-muted">基于您的体型数据生成</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <h6>搭配详情</h6>
                                    <div class="outfit-items-list">
                                        ${outfit.items.map(item => `
                                            <div class="outfit-item d-flex align-items-center mb-3">
                                                <img src="${item.image}" alt="${item.name}" class="item-image me-3">
                                                <div class="flex-grow-1">
                                                    <div class="fw-bold">${item.name}</div>
                                                    <small class="text-muted">${item.category} - ${item.brand}</small>
                                                    <div class="text-primary">¥${item.price}</div>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                    <div class="outfit-total mt-3 p-3 bg-light rounded">
                                        <div class="d-flex justify-content-between">
                                            <span>整套价格：</span>
                                            <strong class="text-primary">¥${this.calculateOutfitPrice(outfit)}</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                            <button type="button" class="btn btn-primary" onclick="recommendationModule.addToWardrobe(${outfit.id})">
                                <i class="bi bi-plus-circle me-2"></i>添加到衣柜
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // 移除已存在的模态框
        const existingModal = document.getElementById('tryOnModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // 添加新模态框到页面
        document.body.insertAdjacentHTML('beforeend', modal);
        
        // 显示模态框
        const modalElement = new bootstrap.Modal(document.getElementById('tryOnModal'));
        modalElement.show();
        
        // 模态框关闭后移除
        document.getElementById('tryOnModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    addToWardrobe(outfitId) {
        const user = window.app.currentUser;
        if (!user) {
            window.app.showNotification('请先登录', 'warning');
            return;
        }
        
        const outfit = window.dataManager.getData('outfits').find(o => o.id === parseInt(outfitId));
        if (!outfit) return;
        
        // 添加到用户的衣柜
        const wardrobe = window.dataManager.getData('wardrobe') || [];
        const userWardrobe = wardrobe.filter(w => w.userId === user.id);
        
        // 检查是否已经添加过
        const existingItem = userWardrobe.find(w => w.outfitId === outfitId);
        if (existingItem) {
            window.app.showNotification('该搭配已在您的衣柜中', 'info');
            return;
        }
        
        // 添加新搭配
        wardrobe.push({
            id: Date.now(),
            userId: user.id,
            outfitId: outfitId,
            items: outfit.items.map(item => ({
                ...item,
                purchaseLink: this.generatePurchaseLink(item)
            })),
            addTime: new Date().toISOString()
        });
        
        window.dataManager.setData('wardrobe', wardrobe);
        
        // 关闭模态框
        const modal = bootstrap.Modal.getInstance(document.getElementById('tryOnModal'));
        if (modal) {
            modal.hide();
        }
        
        window.app.showNotification('已添加到衣柜！', 'success');
    }

    generatePurchaseLink(item) {
        // 模拟生成购买链接
        const platforms = ['淘宝', '京东', '天猫', '小红书'];
        const platform = platforms[Math.floor(Math.random() * platforms.length)];
        
        return {
            platform: platform,
            url: `#/purchase/${item.id}`,
            price: item.price
        };
    }

    viewOutfitDetails(outfitId) {
        const outfit = window.dataManager.getData('outfits').find(o => o.id === parseInt(outfitId));
        if (!outfit) return;
        
        // 显示详情模态框
        const modal = `
            <div class="modal fade" id="outfitDetailsModal" tabindex="-1">
                <div class="modal-dialog modal-xl">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">${outfit.name} - 搭配详情</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <img src="${outfit.image}" class="img-fluid rounded" alt="${outfit.name}">
                                </div>
                                <div class="col-md-6">
                                    <h6>搭配描述</h6>
                                    <p>${outfit.description}</p>
                                    
                                    <h6 class="mt-4">适用场景</h6>
                                    <div class="mb-3">
                                        ${this.getSceneBadge(outfit.scene)}
                                    </div>
                                    
                                    <h6>风格标签</h6>
                                    <div class="mb-3">
                                        ${outfit.tags.map(tag => `<span class="badge bg-secondary me-1">${tag}</span>`).join('')}
                                    </div>
                                    
                                    <h6>适用条件</h6>
                                    <ul class="list-unstyled">
                                        <li><i class="bi bi-check-circle text-success me-2"></i>适合${outfit.suitableBodyTypes.join('、')}体型</li>
                                        <li><i class="bi bi-check-circle text-success me-2"></i>适合${outfit.suitableSkinColors.join('、')}肤色</li>
                                        <li><i class="bi bi-check-circle text-success me-2"></i>适合${outfit.suitableSeasons.join('、')}季节</li>
                                    </ul>
                                </div>
                            </div>
                            
                            <div class="row mt-4">
                                <div class="col-12">
                                    <h6>单品清单</h6>
                                    <div class="row">
                                        ${outfit.items.map(item => `
                                            <div class="col-md-4 mb-3">
                                                <div class="card h-100">
                                                    <img src="${item.image}" class="card-img-top" alt="${item.name}" style="height: 150px; object-fit: cover;">
                                                    <div class="card-body">
                                                        <h6 class="card-title">${item.name}</h6>
                                                        <p class="card-text">
                                                            <small class="text-muted">${item.category}</small><br>
                                                            <strong class="text-primary">¥${item.price}</strong>
                                                        </p>
                                                        <button class="btn btn-outline-primary btn-sm w-100" onclick="recommendationModule.viewItemDetails(${item.id})">
                                                            查看详情
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">关闭</button>
                            <button type="button" class="btn btn-primary" onclick="recommendationModule.showTryOnModal(${outfit.id})">
                                <i class="bi bi-magic me-2"></i>虚拟试穿
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // 移除已存在的模态框
        const existingModal = document.getElementById('outfitDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // 添加新模态框到页面
        document.body.insertAdjacentHTML('beforeend', modal);
        
        // 显示模态框
        const modalElement = new bootstrap.Modal(document.getElementById('outfitDetailsModal'));
        modalElement.show();
        
        // 模态框关闭后移除
        document.getElementById('outfitDetailsModal').addEventListener('hidden.bs.modal', function() {
            this.remove();
        });
    }

    getSceneBadge(scene) {
        const sceneConfig = window.dataManager.getScenes().find(s => s.id === scene);
        if (!sceneConfig) return '';
        
        return `<span class="badge bg-primary">
                    <i class="bi ${sceneConfig.icon} me-1"></i>${sceneConfig.name}
                </span>`;
    }

    viewItemDetails(itemId) {
        window.app.showNotification('单品详情功能开发中...', 'info');
    }

    refreshRecommendations() {
        // 显示加载动画
        const container = document.getElementById('recommendationsContainer');
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">加载中...</span>
                </div>
                <p class="mt-3 text-muted">正在为您生成新的推荐...</p>
            </div>
        `;
        
        // 模拟加载延迟
        setTimeout(() => {
            this.loadRecommendations();
        }, 1000);
    }
}

// 创建全局推荐模块实例
window.recommendationModule = new RecommendationModule();