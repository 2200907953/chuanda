// 穿搭诊断模块
class DiagnosisModule {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.diagnosisData = {};
    }

    init() {
        this.bindEvents();
        this.showStep(1);
    }

    bindEvents() {
        // 下一步按钮
        document.addEventListener('click', (e) => {
            if (e.target.id === 'nextStep') {
                this.nextStep();
            } else if (e.target.id === 'prevStep') {
                this.prevStep();
            } else if (e.target.id === 'saveDiagnosis') {
                this.saveDiagnosis();
            }
        });

        // 风格选择
        document.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox' && e.target.name === 'stylePreference') {
                this.updateStyleSelection();
            }
        });
    }

    showStep(step) {
        this.currentStep = step;
        const content = document.getElementById('diagnosisContent');
        
        switch(step) {
            case 1:
                content.innerHTML = this.getBasicInfoStep();
                break;
            case 2:
                content.innerHTML = this.getSceneStep();
                break;
            case 3:
                content.innerHTML = this.getStyleStep();
                break;
            case 4:
                content.innerHTML = this.getBudgetStep();
                break;
        }
        
        this.updateProgress();
        this.updateButtons();
    }

    getBasicInfoStep() {
        const user = window.app.currentUser;
        return `
            <div class="card">
                <div class="card-header">
                    <h5 class="mb-0">基础信息</h5>
                    <small class="text-muted">请填写您的基本信息，用于生成个性化穿搭建议</small>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">身高 (cm)</label>
                                <input type="number" class="form-control" id="height" 
                                       value="${user.height || ''}" min="120" max="220" required>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">体重 (kg)</label>
                                <input type="number" class="form-control" id="weight" 
                                       value="${user.weight || ''}" min="30" max="150" required>
                            </div>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">体型</label>
                                <select class="form-select" id="bodyType" required>
                                    <option value="">请选择体型</option>
                                    ${window.dataManager.getBodyTypes().map(type => 
                                        `<option value="${type}" ${user.bodyType === type ? 'selected' : ''}>${type}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">肤色</label>
                                <select class="form-select" id="skinColor" required>
                                    <option value="">请选择肤色</option>
                                    ${window.dataManager.getSkinColors().map(color => 
                                        `<option value="${color}" ${user.skinColor === color ? 'selected' : ''}>${color}</option>`
                                    ).join('')}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    getSceneStep() {
        const scenes = window.dataManager.getScenes();
        return `
            <div class="card">
                <div class="card-header">
                    <h5 class="mb-0">日常场景</h5>
                    <small class="text-muted">选择您最常出现的场景，我们将为您推荐适合的搭配</small>
                </div>
                <div class="card-body">
                    <div class="scene-selector">
                        ${scenes.map(scene => `
                            <div class="scene-option" data-scene="${scene.id}" onclick="diagnosisModule.selectScene(${scene.id})">
                                <i class="bi ${scene.icon}"></i>
                                <div class="fw-bold">${scene.name}</div>
                                <small class="text-muted">${scene.description}</small>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    getStyleStep() {
        const styles = window.dataManager.getStyles();
        return `
            <div class="card">
                <div class="card-header">
                    <h5 class="mb-0">风格偏好</h5>
                    <small class="text-muted">选择您喜欢的穿搭风格（可多选）</small>
                </div>
                <div class="card-body">
                    <div class="row">
                        ${styles.map((style, index) => `
                            <div class="col-md-3 col-6 mb-3">
                                <div class="form-check">
                                    <input class="form-check-input" type="checkbox" 
                                           name="stylePreference" value="${style}" id="style${index}">
                                    <label class="form-check-label" for="style${index}">
                                        ${style}
                                    </label>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div id="styleSelectionInfo" class="alert alert-info d-none">
                        已选择 <span id="selectedCount">0</span> 种风格
                    </div>
                </div>
            </div>
        `;
    }

    getBudgetStep() {
        return `
            <div class="card">
                <div class="card-header">
                    <h5 class="mb-0">预算范围</h5>
                    <small class="text-muted">选择您的购物预算范围，我们将为您推荐合适价位的单品</small>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-4 mb-3">
                            <div class="form-check">
                                <input class="form-check-input" type="radio" name="budget" id="budget1" value="0-300">
                                <label class="form-check-label" for="budget1">
                                    <strong>0-300元</strong><br>
                                    <small class="text-muted">经济实惠，基础款为主</small>
                                </label>
                            </div>
                        </div>
                        <div class="col-md-4 mb-3">
                            <div class="form-check">
                                <input class="form-check-input" type="radio" name="budget" id="budget2" value="300-800" checked>
                                <label class="form-check-label" for="budget2">
                                    <strong>300-800元</strong><br>
                                    <small class="text-muted">中等价位，品质与价格平衡</small>
                                </label>
                            </div>
                        </div>
                        <div class="col-md-4 mb-3">
                            <div class="form-check">
                                <input class="form-check-input" type="radio" name="budget" id="budget3" value="800+">
                                <label class="form-check-label" for="budget3">
                                    <strong>800元以上</strong><br>
                                    <small class="text-muted">高端品质，追求设计感</small>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    selectScene(sceneId) {
        // 移除所有选中状态
        document.querySelectorAll('.scene-option').forEach(option => {
            option.classList.remove('active');
        });
        
        // 添加选中状态
        const selectedOption = document.querySelector(`[data-scene="${sceneId}"]`);
        if (selectedOption) {
            selectedOption.classList.add('active');
        }
        
        this.diagnosisData.scene = sceneId;
    }

    updateStyleSelection() {
        const checkboxes = document.querySelectorAll('input[name="stylePreference"]:checked');
        const selectedCount = checkboxes.length;
        const infoDiv = document.getElementById('styleSelectionInfo');
        const countSpan = document.getElementById('selectedCount');
        
        if (selectedCount > 0) {
            infoDiv.classList.remove('d-none');
            countSpan.textContent = selectedCount;
        } else {
            infoDiv.classList.add('d-none');
        }
    }

    nextStep() {
        // 收集当前步骤的数据
        if (!this.collectCurrentStepData()) {
            return;
        }
        
        if (this.currentStep < this.totalSteps) {
            this.showStep(this.currentStep + 1);
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            this.showStep(this.currentStep - 1);
        }
    }

    collectCurrentStepData() {
        switch(this.currentStep) {
            case 1:
                const height = document.getElementById('height').value;
                const weight = document.getElementById('weight').value;
                const bodyType = document.getElementById('bodyType').value;
                const skinColor = document.getElementById('skinColor').value;
                
                if (!height || !weight || !bodyType || !skinColor) {
                    window.app.showNotification('请填写完整的基础信息', 'warning');
                    return false;
                }
                
                this.diagnosisData.height = parseInt(height);
                this.diagnosisData.weight = parseInt(weight);
                this.diagnosisData.bodyType = bodyType;
                this.diagnosisData.skinColor = skinColor;
                break;
                
            case 2:
                if (!this.diagnosisData.scene) {
                    window.app.showNotification('请选择一个日常场景', 'warning');
                    return false;
                }
                break;
                
            case 3:
                const selectedStyles = Array.from(document.querySelectorAll('input[name="stylePreference"]:checked'))
                    .map(cb => cb.value);
                this.diagnosisData.stylePreference = selectedStyles;
                break;
                
            case 4:
                const budget = document.querySelector('input[name="budget"]:checked');
                if (!budget) {
                    window.app.showNotification('请选择一个预算范围', 'warning');
                    return false;
                }
                this.diagnosisData.budget = budget.value;
                break;
        }
        
        return true;
    }

    updateProgress() {
        const progress = (this.currentStep / this.totalSteps) * 100;
        const progressBar = document.querySelector('.progress-bar');
        const progressText = document.getElementById('progressText');
        
        if (progressBar) {
            progressBar.style.width = progress + '%';
            progressBar.textContent = Math.round(progress) + '%';
        }
        
        if (progressText) {
            progressText.textContent = `步骤 ${this.currentStep} / ${this.totalSteps}`;
        }
    }

    updateButtons() {
        const prevBtn = document.getElementById('prevStep');
        const nextBtn = document.getElementById('nextStep');
        const saveBtn = document.getElementById('saveDiagnosis');
        
        if (prevBtn) {
            prevBtn.style.display = this.currentStep === 1 ? 'none' : 'inline-block';
        }
        
        if (nextBtn && saveBtn) {
            if (this.currentStep === this.totalSteps) {
                nextBtn.style.display = 'none';
                saveBtn.style.display = 'inline-block';
            } else {
                nextBtn.style.display = 'inline-block';
                saveBtn.style.display = 'none';
            }
        }
    }

    saveDiagnosis() {
        if (!this.collectCurrentStepData()) {
            return;
        }
        
        // 生成穿搭画像
        const portrait = this.generatePortrait();
        
        // 保存到本地存储
        const portraits = window.dataManager.getData('stylePortraits') || [];
        const existingPortrait = portraits.find(p => p.userId === window.app.currentUser.id);
        
        if (existingPortrait) {
            // 更新现有画像
            Object.assign(existingPortrait, portrait);
            existingPortrait.updateTime = new Date().toISOString();
        } else {
            // 创建新画像
            portrait.id = Date.now();
            portrait.userId = window.app.currentUser.id;
            portrait.createTime = new Date().toISOString();
            portraits.push(portrait);
        }
        
        window.dataManager.setData('stylePortraits', portraits);
        
        // 显示结果
        this.showPortraitResult(portrait);
        
        window.app.showNotification('穿搭画像创建成功！', 'success');
    }

    generatePortrait() {
        const data = this.diagnosisData;
        
        // 生成配色方案（基于肤色和风格）
        const colorScheme = this.generateColorScheme(data.skinColor, data.stylePreference);
        
        // 生成推荐单品（基于体型和风格）
        const recommendedItems = this.generateRecommendedItems(data.bodyType, data.stylePreference);
        
        return {
            height: data.height,
            weight: data.weight,
            bodyType: data.bodyType,
            skinColor: data.skinColor,
            scene: data.scene,
            budget: data.budget,
            stylePreference: data.stylePreference,
            colorScheme: colorScheme,
            recommendedItems: recommendedItems,
            matchingTips: this.generateMatchingTips(data)
        };
    }

    generateColorScheme(skinColor, styles) {
        const schemes = {
            '冷白皮': ['粉色系', '蓝色系', '紫色系', '银色系'],
            '暖白皮': ['米色系', '驼色系', '橙色系', '金色系'],
            '黄皮': ['酒红色', '墨绿色', '藏蓝色', '灰色系'],
            '黑皮': ['白色', '亮黄色', '宝蓝色', '正红色'],
            '小麦色': ['棕色系', '军绿色', '砖红色', '米白色']
        };
        
        return schemes[skinColor] || schemes['黄皮'];
    }

    generateRecommendedItems(bodyType, styles) {
        const recommendations = {
            '梨形': {
                '上衣': ['宽松上衣', 'A字型外套', '长款上衣'],
                '下装': ['直筒裤', '阔腿裤', 'A字裙'],
                '鞋子': ['尖头鞋', '厚底鞋', '长靴']
            },
            '苹果形': {
                '上衣': ['V领上衣', '宽松T恤', '开衫外套'],
                '下装': ['紧身裤', '铅笔裤', '短裙'],
                '鞋子': ['高跟鞋', '尖头鞋', '及踝靴']
            },
            '沙漏形': {
                '上衣': ['修身上衣', '收腰外套', '紧身T恤'],
                '下装': ['包臀裙', '修身裤', '高腰裤'],
                '鞋子': ['高跟鞋', '尖头鞋', '凉鞋']
            },
            '矩形': {
                '上衣': ['荷叶边上衣', '装饰性外套', '层次感上衣'],
                '下装': ['百褶裙', '喇叭裤', '花苞裤'],
                '鞋子': ['圆头鞋', '装饰性鞋子', '厚底鞋']
            }
        };
        
        return recommendations[bodyType] || recommendations['梨形'];
    }

    generateMatchingTips(data) {
        const tips = [];
        
        // 基于体型的建议
        switch(data.bodyType) {
            case '梨形':
                tips.push('上浅下深的配色可以平衡身材比例');
                tips.push('选择宽松的上衣搭配修身的下装');
                break;
            case '苹果形':
                tips.push('V领设计可以拉长颈部线条');
                tips.push('选择直筒或微喇的下装');
                break;
            case '沙漏形':
                tips.push('突出腰线是关键');
                tips.push('修身的剪裁更能展现身材优势');
                break;
            case '矩形':
                tips.push('通过层次感和装饰增加曲线感');
                tips.push('腰带是塑造腰线的好帮手');
                break;
        }
        
        // 基于肤色的建议
        tips.push(`您的肤色适合${this.generateColorScheme(data.skinColor, data.stylePreference).slice(0, 3).join('、')}等色系`);
        
        return tips;
    }

    showPortraitResult(portrait) {
        const content = document.getElementById('diagnosisContent');
        content.innerHTML = `
            <div class="card">
                <div class="card-header text-center">
                    <h4 class="mb-0">
                        <i class="bi bi-check-circle text-success me-2"></i>穿搭画像创建成功！
                    </h4>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <h6 class="text-primary mb-3">基本信息</h6>
                            <ul class="list-unstyled">
                                <li><strong>身高：</strong>${portrait.height}cm</li>
                                <li><strong>体重：</strong>${portrait.weight}kg</li>
                                <li><strong>体型：</strong>${portrait.bodyType}</li>
                                <li><strong>肤色：</strong>${portrait.skinColor}</li>
                                <li><strong>预算：</strong>${portrait.budget}元</li>
                            </ul>
                        </div>
                        <div class="col-md-6">
                            <h6 class="text-primary mb-3">风格偏好</h6>
                            <div class="style-tags mb-3">
                                ${portrait.stylePreference.map(style => 
                                    `<span class="style-tag">${style}</span>`
                                ).join('')}
                            </div>
                            <h6 class="text-primary mb-3">推荐配色</h6>
                            <div class="style-tags mb-3">
                                ${portrait.colorScheme.map(color => 
                                    `<span class="style-tag">${color}</span>`
                                ).join('')}
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-4">
                        <h6 class="text-primary mb-3">穿搭建议</h6>
                        <div class="alert alert-light">
                            <ul class="mb-0">
                                ${portrait.matchingTips.map(tip => `<li>${tip}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                    
                    <div class="text-center mt-4">
                        <button class="btn btn-primary me-2" onclick="app.showPage('recommendation')">
                            <i class="bi bi-magic me-2"></i>查看搭配推荐
                        </button>
                        <button class="btn btn-outline-secondary" onclick="app.showPage('home')">
                            <i class="bi bi-house me-2"></i>返回首页
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
}

// 创建全局诊断模块实例
window.diagnosisModule = new DiagnosisModule();