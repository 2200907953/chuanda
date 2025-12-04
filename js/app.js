// 主应用逻辑
class FashionApp {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'home';
        this.init();
    }

    init() {
        // 检查登录状态
        this.checkLoginStatus();
        
        // 绑定导航事件
        this.bindNavigationEvents();
        
        // 显示首页
        this.showPage('home');
        
        // 增强用户体验
        this.enhanceUserExperience();
        
        // 添加页面可见性支持
        this.addPageVisibilitySupport();
        
        // 添加离线支持
        this.addOfflineSupport();
    }

    // 检查登录状态
    checkLoginStatus() {
        const userStr = localStorage.getItem('currentUser');
        if (userStr) {
            this.currentUser = JSON.parse(userStr);
            this.updateNavigation();
        }
    }

    // 更新导航栏
    updateNavigation() {
        const userNav = document.getElementById('userNav');
        const mainNav = document.getElementById('mainNav');
        
        if (this.currentUser) {
            userNav.innerHTML = `
                <li class="nav-item dropdown">
                    <a class="nav-link dropdown-toggle" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown">
                        <img src="${this.currentUser.avatar}" class="rounded-circle me-2" width="30" height="30" alt="头像">
                        ${this.currentUser.username}
                    </a>
                    <ul class="dropdown-menu">
                        <li><a class="dropdown-item" href="#" onclick="app.showPage('profile')"><i class="bi bi-person me-2"></i>个人资料</a></li>
                        <li><a class="dropdown-item" href="#" onclick="app.showPage('wardrobe')"><i class="bi bi-bag me-2"></i>我的衣柜</a></li>
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item" href="#" onclick="app.logout()"><i class="bi bi-box-arrow-right me-2"></i>退出登录</a></li>
                    </ul>
                </li>
            `;
            
            // 显示所有导航项
            mainNav.innerHTML = `
                <li class="nav-item">
                    <a class="nav-link" href="#" onclick="app.showPage('home')">首页</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#" onclick="app.showPage('diagnosis')">穿搭诊断</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#" onclick="app.showPage('recommendation')">搭配推荐</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#" onclick="app.showPage('wardrobe')">虚拟衣柜</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#" onclick="app.showPage('tutorial')">穿搭教程</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#" onclick="app.showPage('community')">社区</a>
                </li>
            `;
        }
    }

    // 显示页面
    showPage(pageName) {
        this.currentPage = pageName;
        const content = document.getElementById('mainContent');
        
        // 更新导航激活状态
        this.updateNavActive(pageName);
        
        // 根据页面名称显示对应内容
        switch(pageName) {
            case 'home':
                content.innerHTML = this.getHomePage();
                break;
            case 'login':
                content.innerHTML = this.getLoginPage();
                this.bindLoginEvents();
                break;
            case 'register':
                content.innerHTML = this.getRegisterPage();
                this.bindRegisterEvents();
                break;
            case 'diagnosis':
                if (!this.checkAuth()) return;
                content.innerHTML = this.getDiagnosisPage();
                if (window.diagnosisModule) {
                    window.diagnosisModule.init();
                }
                break;
            case 'recommendation':
                if (!this.checkAuth()) return;
                content.innerHTML = this.getRecommendationPage();
                if (window.recommendationModule) {
                    window.recommendationModule.init();
                }
                break;
            case 'wardrobe':
                if (!this.checkAuth()) return;
                content.innerHTML = this.getWardrobePage();
                if (window.wardrobeModule) {
                    window.wardrobeModule.init();
                }
                break;
            case 'tutorial':
                if (!this.checkAuth()) return;
                content.innerHTML = this.getTutorialPage();
                if (window.tutorialModule) {
                    window.tutorialModule.init();
                }
                break;
            case 'community':
                if (!this.checkAuth()) return;
                content.innerHTML = this.getCommunityPage();
                this.communityModule.init();
                break;
            case 'profile':
                if (!this.checkAuth()) return;
                content.innerHTML = this.getProfilePage();
                this.bindProfileEvents();
                break;
            default:
                content.innerHTML = this.getHomePage();
        }
        
        // 添加淡入动画
        content.classList.add('fade-in');
        setTimeout(() => content.classList.remove('fade-in'), 500);
    }

    // 检查认证
    checkAuth() {
        if (!this.currentUser) {
            this.showNotification('请先登录', 'warning');
            this.showPage('login');
            return false;
        }
        return true;
    }

    // 更新导航激活状态
    updateNavActive(pageName) {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => link.classList.remove('active'));
        
        const activeLink = document.querySelector(`[onclick="app.showPage('${pageName}')"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    // 绑定导航事件
    bindNavigationEvents() {
        // 阻止默认链接行为
        document.addEventListener('click', (e) => {
            if (e.target.tagName === 'A' && e.target.getAttribute('href') === '#') {
                e.preventDefault();
            }
        });
    }

    // 退出登录
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.updateNavigation();
        this.showNotification('已退出登录', 'info');
        this.showPage('home');
    }

    // 显示通知（已移动到enhanceUserExperience方法中）

    // 添加用户体验增强功能
    enhanceUserExperience() {
        // 返回顶部按钮
        this.addBackToTopButton();
        
        // 页面加载动画
        this.addLoadingAnimation();
        
        // 键盘快捷键
        this.addKeyboardShortcuts();
        
        // 图片懒加载
        this.addLazyLoading();
        
        // 平滑滚动
        this.addSmoothScrolling();
        
        // 输入框自动聚焦
        this.addAutoFocus();
        
        // 防止重复提交
        this.addFormProtection();
    }
    
    addBackToTopButton() {
        const backToTop = document.createElement('button');
        backToTop.className = 'back-to-top';
        backToTop.innerHTML = '<i class="bi bi-arrow-up"></i>';
        backToTop.onclick = () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        };
        document.body.appendChild(backToTop);
        
        // 监听滚动事件
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
    }
    
    addLoadingAnimation() {
        // 为所有按钮添加点击动画
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn') && !e.target.classList.contains('btn-disabled')) {
                // 添加点击波纹效果
                const ripple = document.createElement('span');
                ripple.className = 'ripple';
                ripple.style.left = e.offsetX + 'px';
                ripple.style.top = e.offsetY + 'px';
                e.target.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            }
        });
    }
    
    addKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl + / 显示快捷键帮助
            if (e.ctrlKey && e.key === '/') {
                e.preventDefault();
                this.showKeyboardShortcuts();
            }
            
            // Esc 关闭模态框
            if (e.key === 'Escape') {
                const modals = document.querySelectorAll('.modal.show');
                modals.forEach(modal => {
                    const bsModal = bootstrap.Modal.getInstance(modal);
                    if (bsModal) bsModal.hide();
                });
            }
            
            // 数字键快速导航
            if (e.ctrlKey && e.key >= '1' && e.key <= '6') {
                e.preventDefault();
                const pages = ['home', 'diagnosis', 'recommendation', 'wardrobe', 'tutorial', 'community'];
                const pageIndex = parseInt(e.key) - 1;
                if (pages[pageIndex]) {
                    this.showPage(pages[pageIndex]);
                }
            }
        });
    }
    
    showKeyboardShortcuts() {
        const shortcuts = [
            { key: 'Ctrl + /', desc: '显示快捷键帮助' },
            { key: 'Esc', desc: '关闭模态框' },
            { key: 'Ctrl + 1-6', desc: '快速导航到主要页面' },
            { key: 'Ctrl + S', desc: '保存当前表单' },
            { key: 'Ctrl + F', desc: '聚焦搜索框' }
        ];
        
        const modalDiv = document.createElement('div');
        modalDiv.className = 'modal fade';
        modalDiv.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">键盘快捷键</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="list-group">
                            ${shortcuts.map(s => `
                                <div class="list-group-item d-flex justify-content-between align-items-center">
                                    <span>${s.desc}</span>
                                    <kbd>${s.key}</kbd>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modalDiv);
        const modal = new bootstrap.Modal(modalDiv);
        modal.show();
        modalDiv.addEventListener('hidden.bs.modal', () => modalDiv.remove());
    }
    
    addLazyLoading() {
        // 简单的图片懒加载实现
        const images = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    observer.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
    
    addSmoothScrolling() {
        // 为所有锚点链接添加平滑滚动
        document.addEventListener('click', (e) => {
            if (e.target.tagName === 'A' && e.target.getAttribute('href')?.startsWith('#')) {
                const target = document.querySelector(e.target.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    }
    
    addAutoFocus() {
        // 模态框显示时自动聚焦第一个输入框
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            modal.addEventListener('shown.bs.modal', () => {
                const firstInput = modal.querySelector('input, textarea, select');
                if (firstInput) {
                    firstInput.focus();
                }
            });
        });
    }
    
    addFormProtection() {
        // 防止表单重复提交
        document.addEventListener('submit', (e) => {
            const form = e.target;
            const submitBtn = form.querySelector('button[type="submit"]');
            
            if (submitBtn && !submitBtn.disabled) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="loading"></span> 处理中...';
                
                // 3秒后重新启用按钮（防止卡死）
                setTimeout(() => {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = submitBtn.dataset.originalText || '提交';
                }, 3000);
            }
        });
    }

    // 获取首页内容
    getHomePage() {
        return `
            <div class="container py-5">
                <div class="row align-items-center min-vh-100">
                    <div class="col-lg-6">
                        <div class="hero-content">
                            <h1 class="display-4 fw-bold text-primary mb-4">
                                发现你的专属穿搭风格
                            </h1>
                            <p class="lead text-muted mb-4">
                                个性化穿搭诊断，智能搭配推荐，虚拟衣柜管理，
                                让每一次穿搭都成为展现自我的机会。
                            </p>
                            <div class="d-flex gap-3">
                                ${this.currentUser ? 
                                    `<a href="#" onclick="app.showPage('diagnosis')" class="btn btn-primary btn-lg">
                                        <i class="bi bi-stars me-2"></i>开始穿搭诊断
                                    </a>` :
                                    `<a href="#" onclick="app.showPage('register')" class="btn btn-primary btn-lg">
                                        <i class="bi bi-person-plus me-2"></i>立即注册
                                    </a>
                                    <a href="#" onclick="app.showPage('login')" class="btn btn-outline-primary btn-lg">
                                        <i class="bi bi-box-arrow-in-right me-2"></i>用户登录
                                    </a>`
                                }
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <div class="hero-image text-center">
                            <div class="card shadow-lg border-0" style="border-radius: 20px;">
                                <div class="card-body p-5">
                                    <div class="row g-3">
                                        <div class="col-6">
                                            <div class="feature-item text-center p-3 rounded-3 bg-light">
                                                <i class="bi bi-magic display-6 text-primary mb-3"></i>
                                                <h6 class="fw-bold">智能诊断</h6>
                                                <small class="text-muted">AI个性化分析</small>
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="feature-item text-center p-3 rounded-3 bg-light">
                                                <i class="bi bi-palette display-6 text-secondary mb-3"></i>
                                                <h6 class="fw-bold">搭配推荐</h6>
                                                <small class="text-muted">场景化方案</small>
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="feature-item text-center p-3 rounded-3 bg-light">
                                                <i class="bi bi-bag display-6 text-warning mb-3"></i>
                                                <h6 class="fw-bold">虚拟衣柜</h6>
                                                <small class="text-muted">智能管理</small>
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="feature-item text-center p-3 rounded-3 bg-light">
                                                <i class="bi bi-people display-6 text-info mb-3"></i>
                                                <h6 class="fw-bold">社区分享</h6>
                                                <small class="text-muted">穿搭交流</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 获取登录页面
    getLoginPage() {
        return `
            <div class="container py-5">
                <div class="row justify-content-center">
                    <div class="col-md-6 col-lg-4">
                        <div class="card shadow-lg border-0">
                            <div class="card-header text-center">
                                <h4 class="mb-0">
                                    <i class="bi bi-person-circle me-2"></i>用户登录
                                </h4>
                            </div>
                            <div class="card-body p-4">
                                <form id="loginForm">
                                    <div class="mb-3">
                                        <label class="form-label">手机号</label>
                                        <input type="tel" class="form-control" id="loginPhone" required>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">密码</label>
                                        <input type="password" class="form-control" id="loginPassword" required>
                                    </div>
                                    <div class="mb-3 form-check">
                                        <input type="checkbox" class="form-check-input" id="rememberMe">
                                        <label class="form-check-label" for="rememberMe">记住我</label>
                                    </div>
                                    <button type="submit" class="btn btn-primary w-100 mb-3">
                                        <i class="bi bi-box-arrow-in-right me-2"></i>登录
                                    </button>
                                    <div class="text-center">
                                        <p class="mb-0">还没有账号？
                                            <a href="#" onclick="app.showPage('register')">立即注册</a>
                                        </p>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 获取注册页面
    getRegisterPage() {
        return `
            <div class="container py-5">
                <div class="row justify-content-center">
                    <div class="col-md-6 col-lg-4">
                        <div class="card shadow-lg border-0">
                            <div class="card-header text-center">
                                <h4 class="mb-0">
                                    <i class="bi bi-person-plus me-2"></i>用户注册
                                </h4>
                            </div>
                            <div class="card-body p-4">
                                <form id="registerForm">
                                    <div class="mb-3">
                                        <label class="form-label">用户名</label>
                                        <input type="text" class="form-control" id="registerUsername" required>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">手机号</label>
                                        <input type="tel" class="form-control" id="registerPhone" required>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">密码</label>
                                        <input type="password" class="form-control" id="registerPassword" required>
                                        <small class="form-text text-muted">密码长度8-16位，需包含字母和数字</small>
                                    </div>
                                    <div class="mb-3">
                                        <label class="form-label">确认密码</label>
                                        <input type="password" class="form-control" id="registerConfirmPassword" required>
                                    </div>
                                    <button type="submit" class="btn btn-primary w-100 mb-3">
                                        <i class="bi bi-person-check me-2"></i>注册
                                    </button>
                                    <div class="text-center">
                                        <p class="mb-0">已有账号？
                                            <a href="#" onclick="app.showPage('login')">立即登录</a>
                                        </p>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 获取个人资料页面
    getProfilePage() {
        if (!this.currentUser) return '';
        
        return `
            <div class="container py-5">
                <div class="row justify-content-center">
                    <div class="col-md-8">
                        <div class="card shadow-lg border-0">
                            <div class="card-header">
                                <h4 class="mb-0">
                                    <i class="bi bi-person me-2"></i>个人资料
                                </h4>
                            </div>
                            <div class="card-body p-4">
                                <form id="profileForm">
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">用户名</label>
                                            <input type="text" class="form-control" value="${this.currentUser.username}" readonly>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">手机号</label>
                                            <input type="tel" class="form-control" value="${this.currentUser.phone}" readonly>
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">性别</label>
                                            <select class="form-select" id="profileGender">
                                                <option value="0" ${this.currentUser.gender === 0 ? 'selected' : ''}>未知</option>
                                                <option value="1" ${this.currentUser.gender === 1 ? 'selected' : ''}>男</option>
                                                <option value="2" ${this.currentUser.gender === 2 ? 'selected' : ''}>女</option>
                                            </select>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">生日</label>
                                            <input type="date" class="form-control" id="profileBirthday" value="${this.currentUser.birthday || ''}">
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">身高 (cm)</label>
                                            <input type="number" class="form-control" id="profileHeight" value="${this.currentUser.height || ''}" min="120" max="220">
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">体重 (kg)</label>
                                            <input type="number" class="form-control" id="profileWeight" value="${this.currentUser.weight || ''}" min="30" max="150">
                                        </div>
                                    </div>
                                    <div class="row mb-3">
                                        <div class="col-md-6">
                                            <label class="form-label">体型</label>
                                            <select class="form-select" id="profileBodyType">
                                                <option value="">请选择</option>
                                                ${window.dataManager.getBodyTypes().map(type => 
                                                    `<option value="${type}" ${this.currentUser.bodyType === type ? 'selected' : ''}>${type}</option>`
                                                ).join('')}
                                            </select>
                                        </div>
                                        <div class="col-md-6">
                                            <label class="form-label">肤色</label>
                                            <select class="form-select" id="profileSkinColor">
                                                <option value="">请选择</option>
                                                ${window.dataManager.getSkinColors().map(color => 
                                                    `<option value="${color}" ${this.currentUser.skinColor === color ? 'selected' : ''}>${color}</option>`
                                                ).join('')}
                                            </select>
                                        </div>
                                    </div>
                                    <button type="submit" class="btn btn-primary">
                                        <i class="bi bi-save me-2"></i>保存修改
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 绑定登录事件
    bindLoginEvents() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    // 绑定注册事件
    bindRegisterEvents() {
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }
    }

    // 绑定个人资料事件
    bindProfileEvents() {
        const profileForm = document.getElementById('profileForm');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleProfileUpdate();
            });
        }
    }

    // 处理登录
    handleLogin() {
        const phone = document.getElementById('loginPhone').value;
        const password = document.getElementById('loginPassword').value;
        
        // 验证输入
        if (!phone || !password) {
            this.showNotification('请填写完整信息', 'warning');
            return;
        }
        
        // 查找用户
        const users = window.dataManager.getData('users');
        const user = users.find(u => u.phone === phone && u.password === password);
        
        if (user) {
            // 登录成功
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.updateNavigation();
            this.showNotification('登录成功！', 'success');
            this.showPage('home');
        } else {
            this.showNotification('手机号或密码错误', 'danger');
        }
    }

    // 处理注册
    handleRegister() {
        const username = document.getElementById('registerUsername').value;
        const phone = document.getElementById('registerPhone').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        
        // 验证输入
        if (!username || !phone || !password || !confirmPassword) {
            this.showNotification('请填写完整信息', 'warning');
            return;
        }
        
        // 验证密码格式
        if (password.length < 8 || password.length > 16) {
            this.showNotification('密码长度应为8-16位', 'warning');
            return;
        }
        
        // 验证密码一致性
        if (password !== confirmPassword) {
            this.showNotification('两次输入的密码不一致', 'warning');
            return;
        }
        
        // 检查手机号是否已存在
        const users = window.dataManager.getData('users');
        if (users.find(u => u.phone === phone)) {
            this.showNotification('该手机号已注册', 'warning');
            return;
        }
        
        // 创建新用户
        const newUser = {
            id: Date.now(),
            username: username,
            phone: phone,
            password: password,
            avatar: 'https://via.placeholder.com/150/FF6B9D/FFFFFF?text=' + username.charAt(0).toUpperCase(),
            gender: 0,
            height: null,
            weight: null,
            bodyType: '',
            skinColor: '',
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString()
        };
        
        // 保存用户
        users.push(newUser);
        window.dataManager.setData('users', users);
        
        // 自动登录
        this.currentUser = newUser;
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        this.updateNavigation();
        this.showNotification('注册成功！', 'success');
        this.showPage('home');
    }

    // 处理个人资料更新
    handleProfileUpdate() {
        const gender = document.getElementById('profileGender').value;
        const birthday = document.getElementById('profileBirthday').value;
        const height = document.getElementById('profileHeight').value;
        const weight = document.getElementById('profileWeight').value;
        const bodyType = document.getElementById('profileBodyType').value;
        const skinColor = document.getElementById('profileSkinColor').value;
        
        const updates = {
            gender: parseInt(gender),
            birthday: birthday,
            height: height ? parseInt(height) : null,
            weight: weight ? parseInt(weight) : null,
            bodyType: bodyType,
            skinColor: skinColor,
            updateTime: new Date().toISOString()
        };
        
        // 更新用户数据
        const updatedUser = window.dataManager.updateData('users', this.currentUser.id, updates);
        if (updatedUser) {
            this.currentUser = updatedUser;
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));
            this.showNotification('个人资料更新成功！', 'success');
        } else {
            this.showNotification('更新失败，请重试', 'danger');
        }
    }
}

// 初始化各个模块
window.app.diagnosisModule = new DiagnosisModule(window.app);
window.app.recommendationModule = new RecommendationModule(window.app);
window.app.wardrobeModule = new WardrobeModule(window.app);
window.app.tutorialModule = new TutorialModule(window.app);
window.app.communityModule = new CommunityModule(window.app);

// 将模块实例保存到全局变量
window.communityModule = window.app.communityModule;