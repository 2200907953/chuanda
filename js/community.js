class CommunityModule {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.currentFilter = 'all';
        this.currentSort = 'latest';
        this.searchQuery = '';
        this.posts = [];
        this.currentPage = 1;
        this.postsPerPage = 12;
    }

    init() {
        this.loadPosts();
        this.bindEvents();
        this.render();
    }

    loadPosts() {
        this.posts = this.dataManager.getCommunityPosts();
    }

    bindEvents() {
        // 筛选和排序
        $(document).on('click', '.community-filter-btn', (e) => {
            e.preventDefault();
            this.currentFilter = $(e.target).data('filter');
            this.currentPage = 1;
            this.render();
        });

        $(document).on('change', '#community-sort', (e) => {
            this.currentSort = $(e.target).val();
            this.currentPage = 1;
            this.render();
        });

        // 搜索
        $(document).on('input', '#community-search', (e) => {
            this.searchQuery = $(e.target).val().toLowerCase();
            this.currentPage = 1;
            this.render();
        });

        // 发布按钮
        $(document).on('click', '#publish-post-btn', () => {
            this.showPublishModal();
        });

        // 帖子详情
        $(document).on('click', '.post-card', (e) => {
            const postId = $(e.currentTarget).data('id');
            this.showPostDetail(postId);
        });

        // 点赞
        $(document).on('click', '.like-btn', (e) => {
            e.stopPropagation();
            const postId = $(e.target).closest('.post-card').data('id');
            this.toggleLike(postId);
        });

        // 收藏
        $(document).on('click', '.favorite-btn', (e) => {
            e.stopPropagation();
            const postId = $(e.target).closest('.post-card').data('id');
            this.toggleFavorite(postId);
        });

        // 评论
        $(document).on('click', '.comment-btn', (e) => {
            e.stopPropagation();
            const postId = $(e.target).closest('.post-card').data('id');
            this.showCommentModal(postId);
        });

        // 分页
        $(document).on('click', '.page-link', (e) => {
            e.preventDefault();
            const page = $(e.target).data('page');
            if (page && page !== this.currentPage) {
                this.currentPage = page;
                this.render();
                $('html, body').animate({ scrollTop: 0 }, 'fast');
            }
        });

        // 发布模态框事件
        $(document).on('click', '#submit-post-btn', () => {
            this.submitPost();
        });

        $(document).on('change', '#post-images', (e) => {
            this.previewImages(e.target.files);
        });

        // 评论模态框事件
        $(document).on('click', '#submit-comment-btn', () => {
            this.submitComment();
        });

        // 关注用户
        $(document).on('click', '.follow-btn', (e) => {
            const userId = $(e.target).data('user-id');
            this.toggleFollow(userId);
        });
    }

    getFilteredPosts() {
        let filtered = this.posts;

        // 筛选条件
        if (this.currentFilter !== 'all') {
            switch (this.currentFilter) {
                case 'following':
                    const currentUser = this.dataManager.getCurrentUser();
                    if (currentUser) {
                        filtered = filtered.filter(post => 
                            currentUser.following.includes(post.userId)
                        );
                    }
                    break;
                case 'recommended':
                    filtered = this.getRecommendedPosts();
                    break;
                case 'hot':
                    filtered = filtered.filter(post => post.likes >= 10);
                    break;
            }
        }

        // 搜索筛选
        if (this.searchQuery) {
            filtered = filtered.filter(post => 
                post.title.toLowerCase().includes(this.searchQuery) ||
                post.content.toLowerCase().includes(this.searchQuery) ||
                post.tags.some(tag => tag.toLowerCase().includes(this.searchQuery))
            );
        }

        // 排序
        switch (this.currentSort) {
            case 'latest':
                filtered.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));
                break;
            case 'hot':
                filtered.sort((a, b) => b.likes - a.likes);
                break;
            case 'commented':
                filtered.sort((a, b) => b.comments.length - a.comments.length);
                break;
        }

        return filtered;
    }

    getRecommendedPosts() {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser || !currentUser.stylePortrait) {
            return this.posts.slice(0, 8);
        }

        const userStyle = currentUser.stylePortrait.stylePreference;
        const userScene = currentUser.stylePortrait.scene;

        return this.posts.filter(post => {
            const postStyle = post.tags.filter(tag => 
                ['简约风', '甜酷风', '通勤风', '文艺风', '复古风', '运动风'].includes(tag)
            );
            const postScene = post.tags.filter(tag =>
                ['校园', '职场', '约会', '聚会', '旅行', '日常'].includes(tag)
            );

            return postStyle.some(style => userStyle.includes(style)) ||
                   postScene.some(scene => userScene.includes(scene));
        });
    }

    render() {
        const filteredPosts = this.getFilteredPosts();
        const totalPages = Math.ceil(filteredPosts.length / this.postsPerPage);
        const startIndex = (this.currentPage - 1) * this.postsPerPage;
        const currentPosts = filteredPosts.slice(startIndex, startIndex + this.postsPerPage);
        const currentUser = this.dataManager.getCurrentUser();

        const html = `
            <div class="container-fluid">
                <!-- 页面标题和操作栏 -->
                <div class="row mb-4">
                    <div class="col-md-8">
                        <div class="page-header">
                            <h1 class="page-title">穿搭社区</h1>
                            <p class="page-subtitle">分享你的穿搭灵感，发现更多搭配可能</p>
                        </div>
                    </div>
                    <div class="col-md-4 text-end">
                        <button class="btn btn-primary btn-lg" id="publish-post-btn">
                            <i class="bi bi-plus-circle"></i> 发布穿搭
                        </button>
                    </div>
                </div>

                <!-- 筛选和搜索栏 -->
                <div class="row mb-4">
                    <div class="col-lg-6 col-md-8 mb-3">
                        <div class="filter-tabs">
                            <button class="btn btn-outline-primary community-filter-btn ${this.currentFilter === 'all' ? 'active' : ''}" 
                                    data-filter="all">推荐</button>
                            <button class="btn btn-outline-primary community-filter-btn ${this.currentFilter === 'following' ? 'active' : ''}" 
                                    data-filter="following">关注</button>
                            <button class="btn btn-outline-primary community-filter-btn ${this.currentFilter === 'hot' ? 'active' : ''}" 
                                    data-filter="hot">热门</button>
                            <button class="btn btn-outline-primary community-filter-btn ${this.currentFilter === 'recommended' ? 'active' : ''}" 
                                    data-filter="recommended">个性化</button>
                        </div>
                    </div>
                    <div class="col-lg-3 col-md-4 mb-3">
                        <select class="form-select" id="community-sort">
                            <option value="latest" ${this.currentSort === 'latest' ? 'selected' : ''}>最新发布</option>
                            <option value="hot" ${this.currentSort === 'hot' ? 'selected' : ''}>最多点赞</option>
                            <option value="commented" ${this.currentSort === 'commented' ? 'selected' : ''}>最多评论</option>
                        </select>
                    </div>
                    <div class="col-lg-3 col-md-12 mb-3">
                        <div class="search-box">
                            <input type="text" class="form-control" id="community-search" 
                                   placeholder="搜索穿搭、用户或标签..." value="${this.searchQuery}">
                            <i class="bi bi-search search-icon"></i>
                        </div>
                    </div>
                </div>

                <!-- 帖子网格 -->
                <div class="row">
                    ${currentPosts.length === 0 ? `
                        <div class="col-12">
                            <div class="empty-state">
                                <i class="bi bi-camera display-1 text-muted"></i>
                                <h4 class="text-muted">暂无相关穿搭分享</h4>
                                <p class="text-muted">成为第一个分享穿搭的人吧！</p>
                                <button class="btn btn-primary mt-3" onclick="$('#publish-post-btn').click()">
                                    <i class="bi bi-plus-circle"></i> 发布穿搭
                                </button>
                            </div>
                        </div>
                    ` : currentPosts.map(post => this.renderPostCard(post, currentUser)).join('')}
                </div>

                <!-- 分页 -->
                ${totalPages > 1 ? this.renderPagination(totalPages) : ''}
            </div>

            <!-- 发布模态框 -->
            <div class="modal fade" id="publishModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">发布穿搭分享</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="publish-form">
                                <div class="mb-3">
                                    <label class="form-label">穿搭照片</label>
                                    <input type="file" class="form-control" id="post-images" 
                                           accept="image/*" multiple max="9">
                                    <div class="image-preview mt-2" id="image-preview"></div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">标题</label>
                                    <input type="text" class="form-control" id="post-title" 
                                           placeholder="给你的穿搭起个吸引人的标题" maxlength="50">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">搭配说明</label>
                                    <textarea class="form-control" id="post-content" rows="4" 
                                              placeholder="分享你的搭配心得、场合、单品信息等"></textarea>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">标签</label>
                                    <div class="tag-input-container">
                                        <input type="text" class="form-control" id="post-tags" 
                                               placeholder="添加标签，用空格分隔">
                                        <div class="tag-suggestions mt-2">
                                            <small class="text-muted">推荐标签：</small>
                                            <div class="suggested-tags">
                                                ${this.getSuggestedTags().map(tag => 
                                                    `<span class="badge bg-light text-dark tag-suggestion" data-tag="${tag}">${tag}</span>`
                                                ).join('')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                            <button type="button" class="btn btn-primary" id="submit-post-btn">
                                <i class="bi bi-send"></i> 发布分享
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 评论模态框 -->
            <div class="modal fade" id="commentModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">添加评论</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="comment-form">
                                <div class="mb-3">
                                    <textarea class="form-control" id="comment-content" rows="3" 
                                              placeholder="写下你的评论..."></textarea>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">取消</button>
                            <button type="button" class="btn btn-primary" id="submit-comment-btn">
                                <i class="bi bi-send"></i> 发布评论
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        $('#main-content').html(html);
    }

    renderPostCard(post, currentUser) {
        const user = this.dataManager.getUserById(post.userId);
        const isLiked = currentUser && post.likedBy.includes(currentUser.id);
        const isFavorited = currentUser && currentUser.favoritePosts.includes(post.id);
        const isFollowing = currentUser && currentUser.following.includes(post.userId);

        return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="post-card card h-100" data-id="${post.id}">
                    <div class="post-images">
                        ${this.renderPostImages(post.images)}
                        <div class="post-overlay">
                            <div class="post-stats">
                                <span class="post-stat">
                                    <i class="bi bi-heart"></i> ${post.likes}
                                </span>
                                <span class="post-stat">
                                    <i class="bi bi-chat"></i> ${post.comments.length}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="post-header">
                            <div class="user-info">
                                <img src="${user.avatar}" alt="${user.username}" class="user-avatar">
                                <div class="user-details">
                                    <h6 class="user-name">${user.username}</h6>
                                    <small class="text-muted">${this.formatTime(post.createTime)}</small>
                                </div>
                            </div>
                            ${currentUser && currentUser.id !== post.userId ? `
                                <button class="btn btn-sm btn-outline-primary follow-btn ${isFollowing ? 'following' : ''}" 
                                        data-user-id="${post.userId}">
                                    ${isFollowing ? '已关注' : '关注'}
                                </button>
                            ` : ''}
                        </div>
                        <h5 class="post-title">${post.title}</h5>
                        <p class="post-content">${post.content}</p>
                        <div class="post-tags">
                            ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                    <div class="card-footer">
                        <div class="post-actions">
                            <button class="btn btn-sm btn-outline-danger like-btn ${isLiked ? 'liked' : ''}">
                                <i class="bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'}"></i>
                                ${post.likes}
                            </button>
                            <button class="btn btn-sm btn-outline-primary comment-btn">
                                <i class="bi bi-chat"></i>
                                ${post.comments.length}
                            </button>
                            <button class="btn btn-sm btn-outline-warning favorite-btn ${isFavorited ? 'favorited' : ''}">
                                <i class="bi ${isFavorited ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderPostImages(images) {
        if (images.length === 0) return '<div class="no-image"><i class="bi bi-image"></i></div>';
        
        if (images.length === 1) {
            return `<img src="${images[0]}" alt="穿搭图片" class="post-image-single">`;
        } else if (images.length === 2) {
            return `
                <div class="post-images-grid grid-2">
                    ${images.map(img => `<img src="${img}" alt="穿搭图片" class="post-image">`).join('')}
                </div>
            `;
        } else {
            return `
                <div class="post-images-grid grid-3">
                    ${images.slice(0, 3).map(img => `<img src="${img}" alt="穿搭图片" class="post-image">`).join('')}
                    ${images.length > 3 ? `<div class="more-images">+${images.length - 3}</div>` : ''}
                </div>
            `;
        }
    }

    renderPagination(totalPages) {
        let html = '<nav aria-label="页面导航"><ul class="pagination justify-content-center">';
        
        // 上一页
        html += `
            <li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${this.currentPage - 1}" aria-label="Previous">
                    <span aria-hidden="true">&laquo;</span>
                </a>
            </li>
        `;

        // 页码
        const startPage = Math.max(1, this.currentPage - 2);
        const endPage = Math.min(totalPages, this.currentPage + 2);
        
        if (startPage > 1) {
            html += `<li class="page-item"><a class="page-link" href="#" data-page="1">1</a></li>`;
            if (startPage > 2) {
                html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `
                <li class="page-item ${i === this.currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i}</a>
                </li>
            `;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
            html += `<li class="page-item"><a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a></li>`;
        }

        // 下一页
        html += `
            <li class="page-item ${this.currentPage === totalPages ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${this.currentPage + 1}" aria-label="Next">
                    <span aria-hidden="true">&raquo;</span>
                </a>
            </li>
        `;

        html += '</ul></nav>';
        return html;
    }

    showPublishModal() {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录后再发布内容');
            return;
        }

        $('#publishModal').modal('show');
    }

    previewImages(files) {
        const preview = $('#image-preview');
        preview.empty();

        if (files.length > 9) {
            alert('最多只能上传9张图片');
            $('#post-images').val('');
            return;
        }

        for (let i = 0; i < files.length; i++) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.append(`
                    <div class="preview-image-container">
                        <img src="${e.target.result}" class="preview-image">
                        <button type="button" class="btn-remove-image" data-index="${i}">
                            <i class="bi bi-x"></i>
                        </button>
                    </div>
                `);
            };
            reader.readAsDataURL(files[i]);
        }
    }

    submitPost() {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录');
            return;
        }

        const title = $('#post-title').val().trim();
        const content = $('#post-content').val().trim();
        const tags = $('#post-tags').val().trim().split(/\s+/).filter(tag => tag);
        const files = $('#post-images')[0].files;

        if (!title) {
            alert('请输入标题');
            return;
        }

        if (!content) {
            alert('请输入搭配说明');
            return;
        }

        if (files.length === 0) {
            alert('请至少上传一张图片');
            return;
        }

        // 模拟图片上传
        const images = [];
        for (let i = 0; i < files.length; i++) {
            images.push(URL.createObjectURL(files[i]));
        }

        const newPost = {
            id: Date.now(),
            userId: currentUser.id,
            title: title,
            content: content,
            images: images,
            tags: tags,
            likes: 0,
            likedBy: [],
            comments: [],
            createTime: new Date().toISOString(),
            status: 'published'
        };

        this.dataManager.addCommunityPost(newPost);
        
        // 增加经验值
        this.dataManager.addExperience(currentUser.id, 20);

        $('#publishModal').modal('hide');
        $('#publish-form')[0].reset();
        $('#image-preview').empty();

        alert('发布成功！获得20经验值');
        this.render();
    }

    showPostDetail(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        const user = this.dataManager.getUserById(post.userId);
        const currentUser = this.dataManager.getCurrentUser();
        const isLiked = currentUser && post.likedBy.includes(currentUser.id);
        const isFavorited = currentUser && currentUser.favoritePosts.includes(post.id);
        const isFollowing = currentUser && currentUser.following.includes(post.userId);

        const html = `
            <div class="post-detail">
                <div class="detail-header">
                    <button class="btn btn-light back-btn" id="back-to-community">
                        <i class="bi bi-arrow-left"></i> 返回社区
                    </button>
                </div>

                <div class="row">
                    <div class="col-lg-8">
                        <div class="post-images-carousel">
                            ${post.images.map((img, index) => `
                                <div class="carousel-item ${index === 0 ? 'active' : ''}">
                                    <img src="${img}" alt="穿搭图片" class="detail-image">
                                </div>
                            `).join('')}
                        </div>
                        ${post.images.length > 1 ? `
                            <button class="carousel-control-prev" type="button" data-bs-target="#imageCarousel" data-bs-slide="prev">
                                <span class="carousel-control-prev-icon"></span>
                            </button>
                            <button class="carousel-control-next" type="button" data-bs-target="#imageCarousel" data-bs-slide="next">
                                <span class="carousel-control-next-icon"></span>
                            </button>
                        ` : ''}
                    </div>

                    <div class="col-lg-4">
                        <div class="post-info">
                            <div class="post-author">
                                <img src="${user.avatar}" alt="${user.username}" class="author-avatar">
                                <div class="author-details">
                                    <h5 class="author-name">${user.username}</h5>
                                    <small class="text-muted">${this.formatTime(post.createTime)}</small>
                                </div>
                                ${currentUser && currentUser.id !== post.userId ? `
                                    <button class="btn btn-sm btn-primary follow-btn ${isFollowing ? 'following' : ''}" 
                                            data-user-id="${post.userId}">
                                        ${isFollowing ? '已关注' : '关注'}
                                    </button>
                                ` : ''}
                            </div>

                            <h3 class="post-title">${post.title}</h3>
                            <p class="post-content">${post.content}</p>

                            <div class="post-tags">
                                ${post.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                            </div>

                            <div class="post-actions-detail">
                                <button class="btn btn-lg btn-outline-danger like-btn ${isLiked ? 'liked' : ''}">
                                    <i class="bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'}"></i>
                                    ${post.likes}
                                </button>
                                <button class="btn btn-lg btn-outline-primary comment-btn">
                                    <i class="bi bi-chat"></i>
                                    ${post.comments.length}
                                </button>
                                <button class="btn btn-lg btn-outline-warning favorite-btn ${isFavorited ? 'favorited' : ''}">
                                    <i class="bi ${isFavorited ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
                                </button>
                                <button class="btn btn-lg btn-outline-secondary share-btn">
                                    <i class="bi bi-share"></i>
                                </button>
                            </div>
                        </div>

                        <div class="comments-section">
                            <h5>评论 (${post.comments.length})</h5>
                            <div class="comments-list">
                                ${post.comments.map(comment => this.renderComment(comment)).join('')}
                            </div>
                            <div class="comment-form">
                                <textarea class="form-control" placeholder="写下你的评论..." rows="3"></textarea>
                                <button class="btn btn-primary mt-2" onclick="communityModule.submitCommentFromDetail('${post.id}')">
                                    发布评论
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        $('#main-content').html(html);
        
        // 绑定返回按钮事件
        $('#back-to-community').click(() => {
            this.render();
        });
    }

    renderComment(comment) {
        const user = this.dataManager.getUserById(comment.userId);
        return `
            <div class="comment-item">
                <img src="${user.avatar}" alt="${user.username}" class="comment-avatar">
                <div class="comment-content">
                    <h6 class="comment-author">${user.username}</h6>
                    <p class="comment-text">${comment.content}</p>
                    <small class="text-muted">${this.formatTime(comment.createTime)}</small>
                </div>
            </div>
        `;
    }

    toggleLike(postId) {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录');
            return;
        }

        const post = this.posts.find(p => p.id === postId);
        if (!post) return;

        const userId = currentUser.id;
        const likedIndex = post.likedBy.indexOf(userId);

        if (likedIndex > -1) {
            post.likedBy.splice(likedIndex, 1);
            post.likes--;
        } else {
            post.likedBy.push(userId);
            post.likes++;
        }

        this.dataManager.updateCommunityPost(post);
        this.render();
    }

    toggleFavorite(postId) {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录');
            return;
        }

        const userId = currentUser.id;
        const userData = this.dataManager.getUserById(userId);
        
        const index = userData.favoritePosts.indexOf(postId);
        if (index > -1) {
            userData.favoritePosts.splice(index, 1);
        } else {
            userData.favoritePosts.push(postId);
        }

        this.dataManager.updateUser(userId, userData);
        this.render();
    }

    toggleFollow(userId) {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录');
            return;
        }

        const currentUserData = this.dataManager.getUserById(currentUser.id);
        const index = currentUserData.following.indexOf(userId);

        if (index > -1) {
            currentUserData.following.splice(index, 1);
        } else {
            currentUserData.following.push(userId);
        }

        this.dataManager.updateUser(currentUser.id, currentUserData);
        this.render();
    }

    showCommentModal(postId) {
        const currentUser = this.dataManager.getCurrentUser();
        if (!currentUser) {
            alert('请先登录');
            return;
        }

        $('#commentModal').modal('show');
        $('#submit-comment-btn').data('post-id', postId);
    }

    submitComment() {
        const postId = $('#submit-comment-btn').data('post-id');
        const content = $('#comment-content').val().trim();

        if (!content) {
            alert('请输入评论内容');
            return;
        }

        const currentUser = this.dataManager.getCurrentUser();
        const post = this.posts.find(p => p.id === postId);
        
        if (!post) return;

        const newComment = {
            id: Date.now(),
            userId: currentUser.id,
            content: content,
            createTime: new Date().toISOString()
        };

        post.comments.push(newComment);
        this.dataManager.updateCommunityPost(post);

        $('#commentModal').modal('hide');
        $('#comment-content').val('');

        // 增加经验值
        this.dataManager.addExperience(currentUser.id, 5);

        alert('评论发布成功！获得5经验值');
        this.render();
    }

    submitCommentFromDetail(postId) {
        const content = $('.comment-form textarea').val().trim();
        if (!content) {
            alert('请输入评论内容');
            return;
        }

        const currentUser = this.dataManager.getCurrentUser();
        const post = this.posts.find(p => p.id === postId);
        
        if (!post) return;

        const newComment = {
            id: Date.now(),
            userId: currentUser.id,
            content: content,
            createTime: new Date().toISOString()
        };

        post.comments.push(newComment);
        this.dataManager.updateCommunityPost(post);

        $('.comment-form textarea').val('');
        
        // 增加经验值
        this.dataManager.addExperience(currentUser.id, 5);

        alert('评论发布成功！获得5经验值');
        this.showPostDetail(postId); // 重新渲染详情页
    }

    getSuggestedTags() {
        return [
            '#学生党穿搭', '#职场通勤', '#约会穿搭', '#梨形身材', '#小个子穿搭',
            '#简约风', '#甜酷风', '#文艺风', '#复古风', '#运动风',
            '#日常穿搭', '#聚会穿搭', '#旅行穿搭', '#夏日穿搭', '#秋冬搭配'
        ];
    }

    formatTime(timeString) {
        const date = new Date(timeString);
        const now = new Date();
        const diff = now - date;
        
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        
        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        if (days < 30) return `${days}天前`;
        
        return date.toLocaleDateString('zh-CN');
    }
}