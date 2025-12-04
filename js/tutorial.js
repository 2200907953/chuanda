class TutorialModule {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.currentCategory = 'all';
        this.currentLevel = 'all';
        this.searchQuery = '';
        this.tutorials = [];
    }

    init() {
        this.loadTutorials();
        this.bindEvents();
        this.render();
    }

    loadTutorials() {
        this.tutorials = this.dataManager.getTutorials();
    }

    bindEvents() {
        // 分类筛选
        $(document).on('click', '.tutorial-category-filter', (e) => {
            e.preventDefault();
            this.currentCategory = $(e.target).data('category');
            this.render();
        });

        // 难度筛选
        $(document).on('change', '#tutorial-level-filter', (e) => {
            this.currentLevel = $(e.target).val();
            this.render();
        });

        // 搜索功能
        $(document).on('input', '#tutorial-search', (e) => {
            this.searchQuery = $(e.target).val().toLowerCase();
            this.render();
        });

        // 教程详情
        $(document).on('click', '.tutorial-card', (e) => {
            const tutorialId = $(e.currentTarget).data('id');
            this.showTutorialDetail(tutorialId);
        });

        // 收藏教程
        $(document).on('click', '.favorite-tutorial', (e) => {
            e.stopPropagation();
            const tutorialId = $(e.target).closest('.tutorial-card').data('id');
            this.toggleFavorite(tutorialId);
        });

        // 步骤导航
        $(document).on('click', '.step-nav-btn', (e) => {
            const direction = $(e.target).data('direction');
            this.navigateStep(direction);
        });

        // 完成教程
        $(document).on('click', '#complete-tutorial-btn', (e) => {
            const tutorialId = $(e.target).data('tutorial-id');
            this.completeTutorial(tutorialId);
        });
    }

    getFilteredTutorials() {
        let filtered = this.tutorials;

        // 分类筛选
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(tutorial => tutorial.category === this.currentCategory);
        }

        // 难度筛选
        if (this.currentLevel !== 'all') {
            filtered = filtered.filter(tutorial => tutorial.level === this.currentLevel);
        }

        // 搜索筛选
        if (this.searchQuery) {
            filtered = filtered.filter(tutorial => 
                tutorial.title.toLowerCase().includes(this.searchQuery) ||
                tutorial.description.toLowerCase().includes(this.searchQuery) ||
                tutorial.tags.some(tag => tag.toLowerCase().includes(this.searchQuery))
            );
        }

        return filtered;
    }

    render() {
        const filteredTutorials = this.getFilteredTutorials();
        const categories = this.getCategories();
        const currentUser = this.dataManager.getCurrentUser();

        const html = `
            <div class="container-fluid">
                <!-- 页面标题 -->
                <div class="row mb-4">
                    <div class="col-12">
                        <div class="page-header">
                            <h1 class="page-title">小白穿搭教程</h1>
                            <p class="page-subtitle">从零开始学穿搭，让你轻松掌握搭配技巧</p>
                        </div>
                    </div>
                </div>

                <!-- 筛选和搜索栏 -->
                <div class="row mb-4">
                    <div class="col-lg-8 col-md-6 mb-3">
                        <div class="filter-tabs">
                            ${categories.map(cat => `
                                <button class="btn btn-outline-primary tutorial-category-filter ${this.currentCategory === cat.id ? 'active' : ''}" 
                                        data-category="${cat.id}">
                                    ${cat.name}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    <div class="col-lg-2 col-md-3 mb-3">
                        <select class="form-select" id="tutorial-level-filter">
                            <option value="all" ${this.currentLevel === 'all' ? 'selected' : ''}>所有难度</option>
                            <option value="beginner" ${this.currentLevel === 'beginner' ? 'selected' : ''}>入门级</option>
                            <option value="intermediate" ${this.currentLevel === 'intermediate' ? 'selected' : ''}>进阶级</option>
                            <option value="advanced" ${this.currentLevel === 'advanced' ? 'selected' : ''}>高级</option>
                        </select>
                    </div>
                    <div class="col-lg-2 col-md-3 mb-3">
                        <div class="search-box">
                            <input type="text" class="form-control" id="tutorial-search" 
                                   placeholder="搜索教程..." value="${this.searchQuery}">
                            <i class="bi bi-search search-icon"></i>
                        </div>
                    </div>
                </div>

                <!-- 教程网格 -->
                <div class="row">
                    ${filteredTutorials.length === 0 ? `
                        <div class="col-12">
                            <div class="empty-state">
                                <i class="bi bi-inbox display-1 text-muted"></i>
                                <h4 class="text-muted">暂无相关教程</h4>
                                <p class="text-muted">试试调整筛选条件或搜索关键词</p>
                            </div>
                        </div>
                    ` : filteredTutorials.map(tutorial => this.renderTutorialCard(tutorial, currentUser)).join('')}
                </div>
            </div>
        `;

        $('#main-content').html(html);
    }

    renderTutorialCard(tutorial, currentUser) {
        const isFavorited = currentUser && currentUser.favoriteTutorials.includes(tutorial.id);
        const isCompleted = currentUser && currentUser.completedTutorials.includes(tutorial.id);
        const difficultyLabel = this.getDifficultyLabel(tutorial.level);

        return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="tutorial-card card h-100" data-id="${tutorial.id}">
                    <div class="card-img-top tutorial-image">
                        <img src="${tutorial.image}" alt="${tutorial.title}" class="img-fluid">
                        <div class="tutorial-overlay">
                            <span class="tutorial-duration">
                                <i class="bi bi-clock"></i> ${tutorial.duration}
                            </span>
                            <span class="tutorial-level badge bg-${difficultyLabel.color}">
                                ${difficultyLabel.text}
                            </span>
                        </div>
                        <button class="btn btn-light btn-sm favorite-tutorial ${isFavorited ? 'favorited' : ''}" 
                                title="${isFavorited ? '取消收藏' : '收藏'}">
                            <i class="bi ${isFavorited ? 'bi-heart-fill' : 'bi-heart'}"></i>
                        </button>
                    </div>
                    <div class="card-body">
                        <h5 class="card-title">${tutorial.title}</h5>
                        <p class="card-text">${tutorial.description}</p>
                        <div class="tutorial-meta">
                            <span class="tutorial-views">
                                <i class="bi bi-eye"></i> ${tutorial.views.toLocaleString()}
                            </span>
                            <span class="tutorial-rating">
                                <i class="bi bi-star-fill text-warning"></i> ${tutorial.rating}
                            </span>
                        </div>
                        ${isCompleted ? '<span class="completed-badge"><i class="bi bi-check-circle"></i> 已完成</span>' : ''}
                    </div>
                    <div class="card-footer">
                        <div class="tutorial-tags">
                            ${tutorial.tags.slice(0, 3).map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    showTutorialDetail(tutorialId) {
        const tutorial = this.tutorials.find(t => t.id === tutorialId);
        if (!tutorial) return;

        const currentUser = this.dataManager.getCurrentUser();
        const isFavorited = currentUser && currentUser.favoriteTutorials.includes(tutorialId);
        const currentStep = 0;

        const html = `
            <div class="tutorial-detail">
                <div class="tutorial-header">
                    <button class="btn btn-light back-btn" id="back-to-tutorials">
                        <i class="bi bi-arrow-left"></i> 返回教程列表
                    </button>
                    <div class="tutorial-actions">
                        <button class="btn btn-outline-danger favorite-btn ${isFavorited ? 'favorited' : ''}" 
                                data-tutorial-id="${tutorialId}">
                            <i class="bi ${isFavorited ? 'bi-heart-fill' : 'bi-heart'}"></i>
                            ${isFavorited ? '取消收藏' : '收藏'}
                        </button>
                        <button class="btn btn-primary share-btn">
                            <i class="bi bi-share"></i> 分享
                        </button>
                    </div>
                </div>

                <div class="tutorial-content">
                    <div class="row">
                        <div class="col-lg-8">
                            <div class="tutorial-info">
                                <h1 class="tutorial-title">${tutorial.title}</h1>
                                <div class="tutorial-meta">
                                    <span class="tutorial-duration">
                                        <i class="bi bi-clock"></i> ${tutorial.duration}
                                    </span>
                                    <span class="tutorial-level">
                                        <i class="bi bi-bar-chart"></i> ${this.getDifficultyLabel(tutorial.level).text}
                                    </span>
                                    <span class="tutorial-views">
                                        <i class="bi bi-eye"></i> ${tutorial.views.toLocaleString()} 次观看
                                    </span>
                                    <span class="tutorial-rating">
                                        <i class="bi bi-star-fill text-warning"></i> ${tutorial.rating} 分
                                    </span>
                                </div>
                            </div>

                            <div class="tutorial-steps">
                                <div class="step-navigation">
                                    <button class="btn btn-outline-secondary step-nav-btn" data-direction="prev" 
                                            ${currentStep === 0 ? 'disabled' : ''}>
                                        <i class="bi bi-chevron-left"></i> 上一步
                                    </button>
                                    <span class="step-counter">第 ${currentStep + 1} 步 / 共 ${tutorial.steps.length} 步</span>
                                    <button class="btn btn-primary step-nav-btn" data-direction="next" 
                                            ${currentStep === tutorial.steps.length - 1 ? 'disabled' : ''}>
                                        下一步 <i class="bi bi-chevron-right"></i>
                                    </button>
                                </div>

                                <div class="current-step" data-current-step="${currentStep}">
                                    ${this.renderStep(tutorial.steps[currentStep], currentStep + 1)}
                                </div>
                            </div>
                        </div>

                        <div class="col-lg-4">
                            <div class="tutorial-sidebar">
                                <div class="step-list">
                                    <h5>教程步骤</h5>
                                    <div class="step-items">
                                        ${tutorial.steps.map((step, index) => `
                                            <div class="step-item ${index === currentStep ? 'active' : ''}" data-step="${index}">
                                                <div class="step-number">${index + 1}</div>
                                                <div class="step-info">
                                                    <div class="step-title">${step.title}</div>
                                                    <div class="step-duration">${step.duration}</div>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>

                                <div class="tutorial-materials">
                                    <h5>所需单品</h5>
                                    <div class="material-list">
                                        ${tutorial.materials.map(material => `
                                            <div class="material-item">
                                                <img src="${material.image}" alt="${material.name}" class="material-image">
                                                <div class="material-info">
                                                    <div class="material-name">${material.name}</div>
                                                    <div class="material-category">${material.category}</div>
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>

                                <div class="tutorial-actions-bottom">
                                    <button class="btn btn-success btn-lg w-100" id="complete-tutorial-btn" 
                                            data-tutorial-id="${tutorialId}">
                                        <i class="bi bi-check-circle"></i> 完成教程
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        $('#main-content').html(html);
        this.bindTutorialDetailEvents(tutorial);
    }

    renderStep(step, stepNumber) {
        return `
            <div class="step-content">
                <h3 class="step-title">第${stepNumber}步：${step.title}</h3>
                <div class="step-duration text-muted mb-3">
                    <i class="bi bi-clock"></i> 预计用时：${step.duration}
                </div>
                
                ${step.image ? `
                    <div class="step-image mb-4">
                        <img src="${step.image}" alt="${step.title}" class="img-fluid rounded">
                    </div>
                ` : ''}
                
                <div class="step-description mb-4">
                    ${step.description}
                </div>
                
                ${step.tips ? `
                    <div class="step-tips alert alert-info">
                        <h6><i class="bi bi-lightbulb"></i> 小贴士</h6>
                        ${step.tips}
                    </div>
                ` : ''}
                
                ${step.examples ? `
                    <div class="step-examples">
                        <h6>搭配示例</h6>
                        <div class="row">
                            ${step.examples.map(example => `
                                <div class="col-md-4 mb-3">
                                    <div class="example-item">
                                        <img src="${example.image}" alt="示例" class="img-fluid rounded">
                                        <p class="example-desc">${example.description}</p>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    bindTutorialDetailEvents(tutorial) {
        // 返回按钮
        $('#back-to-tutorials').click(() => {
            this.render();
        });

        // 收藏按钮
        $('.favorite-btn').click((e) => {
            const tutorialId = $(e.target).closest('.favorite-btn').data('tutorial-id');
            this.toggleFavorite(tutorialId);
        });

        // 步骤导航
        $(document).on('click', '.step-nav-btn', (e) => {
            const direction = $(e.target).data('direction');
            this.navigateStepInDetail(direction, tutorial);
        });

        // 步骤列表点击
        $(document).on('click', '.step-item', (e) => {
            const stepIndex = $(e.currentTarget).data('step');
            this.goToStep(stepIndex, tutorial);
        });
    }

    navigateStepInDetail(direction, tutorial) {
        const currentStepElement = $('.current-step');
        let currentStep = parseInt(currentStepElement.data('current-step'));

        if (direction === 'next' && currentStep < tutorial.steps.length - 1) {
            currentStep++;
        } else if (direction === 'prev' && currentStep > 0) {
            currentStep--;
        }

        this.goToStep(currentStep, tutorial);
    }

    goToStep(stepIndex, tutorial) {
        const step = tutorial.steps[stepIndex];
        
        // 更新当前步骤内容
        $('.current-step').html(this.renderStep(step, stepIndex + 1));
        $('.current-step').data('current-step', stepIndex);

        // 更新步骤计数器
        $('.step-counter').text(`第 ${stepIndex + 1} 步 / 共 ${tutorial.steps.length} 步`);

        // 更新导航按钮状态
        $('.step-nav-btn[data-direction="prev"]').prop('disabled', stepIndex === 0);
        $('.step-nav-btn[data-direction="next"]').prop('disabled', stepIndex === tutorial.steps.length - 1);

        // 更新步骤列表激活状态
        $('.step-item').removeClass('active');
        $(`.step-item[data-step="${stepIndex}"]`).addClass('active');
    }

    toggleFavorite(tutorialId) {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录');
            return;
        }

        const userId = currentUser.id;
        const userData = this.dataManager.getUserById(userId);
        
        const index = userData.favoriteTutorials.indexOf(tutorialId);
        if (index > -1) {
            userData.favoriteTutorials.splice(index, 1);
        } else {
            userData.favoriteTutorials.push(tutorialId);
        }

        this.dataManager.updateUser(userId, userData);
        
        // 更新UI
        this.updateFavoriteUI(tutorialId, userData.favoriteTutorials.includes(tutorialId));
    }

    updateFavoriteUI(tutorialId, isFavorited) {
        // 更新教程卡片
        $(`.tutorial-card[data-id="${tutorialId}"] .favorite-tutorial`).toggleClass('favorited', isFavorited);
        $(`.tutorial-card[data-id="${tutorialId}"] .favorite-tutorial i`).toggleClass('bi-heart', !isFavorited).toggleClass('bi-heart-fill', isFavorited);
        
        // 更新详情页
        $('.favorite-btn').toggleClass('favorited', isFavorited);
        $('.favorite-btn i').toggleClass('bi-heart', !isFavorited).toggleClass('bi-heart-fill', isFavorited);
        $('.favorite-btn').html(`<i class="bi ${isFavorited ? 'bi-heart-fill' : 'bi-heart'}"></i> ${isFavorited ? '取消收藏' : '收藏'}`);
    }

    completeTutorial(tutorialId) {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录');
            return;
        }

        const userId = currentUser.id;
        const userData = this.dataManager.getUserById(userId);
        
        if (!userData.completedTutorials.includes(tutorialId)) {
            userData.completedTutorials.push(tutorialId);
            this.dataManager.updateUser(userId, userData);
            
            // 增加经验值
            this.dataManager.addExperience(userId, 50);
            
            alert('恭喜完成教程！获得50经验值');
            
            // 返回教程列表
            this.render();
        }
    }

    getCategories() {
        return [
            { id: 'all', name: '全部教程' },
            { id: 'basics', name: '基础入门' },
            { id: 'color', name: '色彩搭配' },
            { id: 'style', name: '风格塑造' },
            { id: 'occasion', name: '场合穿搭' },
            { id: 'seasonal', name: '季节穿搭' },
            { id: 'accessories', name: '配饰技巧' }
        ];
    }

    getDifficultyLabel(level) {
        const labels = {
            'beginner': { text: '入门级', color: 'success' },
            'intermediate': { text: '进阶级', color: 'warning' },
            'advanced': { text: '高级', color: 'danger' }
        };
        return labels[level] || { text: '未知', color: 'secondary' };
    }
}