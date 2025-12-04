// 数据管理模块
class DataManager {
    constructor() {
        this.initData();
    }

    // 初始化数据
    initData() {
        if (!localStorage.getItem('users')) {
            localStorage.setItem('users', JSON.stringify(this.getDefaultUsers()));
        }
        if (!localStorage.getItem('matchingPlans')) {
            localStorage.setItem('matchingPlans', JSON.stringify(this.getDefaultMatchingPlans()));
        }
        if (!localStorage.getItem('tutorials')) {
            localStorage.setItem('tutorials', JSON.stringify(this.getDefaultTutorials()));
        }
        if (!localStorage.getItem('communityCases')) {
            localStorage.setItem('communityCases', JSON.stringify(this.getDefaultCommunityCases()));
        }
        if (!localStorage.getItem('clothingItems')) {
            localStorage.setItem('clothingItems', JSON.stringify(this.getDefaultClothingItems()));
        }
    }

    // 默认用户数据
    getDefaultUsers() {
        return [
            {
                id: 1,
                username: 'fashion_user',
                phone: '13800138000',
                password: 'password123',
                avatar: 'https://via.placeholder.com/150/FF6B9D/FFFFFF?text=用户',
                gender: 2,
                height: 165,
                weight: 52,
                bodyType: '梨形',
                skinColor: '暖白皮',
                createTime: new Date().toISOString(),
                updateTime: new Date().toISOString()
            }
        ];
    }

    // 默认搭配方案
    getDefaultMatchingPlans() {
        return [
            {
                id: 1,
                sceneId: 1,
                name: '清新校园风',
                top: '白色衬衫',
                bottom: '蓝色牛仔裤',
                shoes: '白色帆布鞋',
                accessory: '简约手表,帆布包',
                matchingLogic: '白色衬衫搭配蓝色牛仔裤是经典的校园风格，简约大方，白色帆布鞋增加青春活力',
                material: '棉质衬衫,牛仔布料,帆布材质',
                adaptBodyType: '梨形,沙漏形,矩形',
                budgetRange: '300-800',
                season: '春秋',
                style: '简约风',
                createTime: new Date().toISOString()
            },
            {
                id: 2,
                sceneId: 2,
                name: '职场通勤装',
                top: '黑色西装外套',
                bottom: '灰色西装裤',
                shoes: '黑色皮鞋',
                accessory: '皮质手提包,简约项链',
                matchingLogic: '黑色西装外套展现专业形象，灰色西装裤平衡整体色调，适合职场环境',
                material: '羊毛混纺,皮质,金属配饰',
                adaptBodyType: '梨形,沙漏形,苹果形',
                budgetRange: '800+',
                season: '秋冬',
                style: '通勤风',
                createTime: new Date().toISOString()
            },
            {
                id: 3,
                sceneId: 3,
                name: '甜美约会装',
                top: '粉色针织开衫',
                bottom: '白色半身裙',
                shoes: '粉色小皮鞋',
                accessory: '珍珠耳环,小手提包',
                matchingLogic: '粉色针织开衫营造温柔感，白色半身裙增加女性魅力，整体色调和谐甜美',
                material: '针织面料,棉质半身裙,皮质鞋子',
                adaptBodyType: '梨形,沙漏形',
                budgetRange: '300-800',
                season: '春夏',
                style: '甜酷风',
                createTime: new Date().toISOString()
            }
        ];
    }

    // 默认教程数据
    getDefaultTutorials() {
        return [
            {
                id: 1,
                title: '基础配色原理',
                category: '基础配色',
                content: '学习色彩搭配的基本原则，包括同色系搭配、对比色搭配、邻近色搭配等技巧',
                videoUrl: 'https://via.placeholder.com/400x300/FF6B9D/FFFFFF?text=配色教程',
                duration: '3分钟',
                difficulty: '初级',
                tags: ['配色', '基础', '理论'],
                createTime: new Date().toISOString()
            },
            {
                id: 2,
                title: '体型修饰技巧',
                category: '体型修饰',
                content: '根据不同体型选择合适的服装款式，达到视觉上的平衡和美化效果',
                videoUrl: 'https://via.placeholder.com/400x300/4ECDC4/FFFFFF?text=体型教程',
                duration: '4分钟',
                difficulty: '中级',
                tags: ['体型', '修饰', '技巧'],
                createTime: new Date().toISOString()
            },
            {
                id: 3,
                title: '配饰点睛之法',
                category: '配饰点睛',
                content: '学会使用配饰来提升整体穿搭的层次感和时尚度',
                videoUrl: 'https://via.placeholder.com/400x300/FFE66D/333333?text=配饰教程',
                duration: '2分钟',
                difficulty: '初级',
                tags: ['配饰', '搭配', '时尚'],
                createTime: new Date().toISOString()
            }
        ];
    }

    // 默认社区案例
    getDefaultCommunityCases() {
        return [
            {
                id: 1,
                userId: 1,
                title: '今日校园穿搭分享',
                content: '简单的白衬衫配牛仔裤，清爽又舒适，适合上课和日常活动',
                pictureUrls: 'https://via.placeholder.com/300x400/f0f0f0/666666?text=校园穿搭',
                tags: '#学生党穿搭 #校园日常 #简约风',
                status: 1,
                likes: 15,
                comments: 3,
                createTime: new Date().toISOString()
            },
            {
                id: 2,
                userId: 1,
                title: '职场新人穿搭心得',
                content: '作为职场新人，我选择了简约大方的搭配，既专业又不会过于成熟',
                pictureUrls: 'https://via.placeholder.com/300x400/e8e8e8/555555?text=职场穿搭',
                tags: '#职场通勤 #新人穿搭 #通勤风',
                status: 1,
                likes: 23,
                comments: 7,
                createTime: new Date().toISOString()
            }
        ];
    }

    // 默认衣物数据
    getDefaultClothingItems() {
        return [
            {
                id: 1,
                userId: 1,
                name: '白色衬衫',
                type: '上衣',
                color: '白色',
                style: '简约',
                pictureUrl: 'https://via.placeholder.com/200x250/ffffff/333333?text=白衬衫',
                season: '春秋',
                createTime: new Date().toISOString()
            },
            {
                id: 2,
                userId: 1,
                name: '蓝色牛仔裤',
                type: '下装',
                color: '蓝色',
                style: '休闲',
                pictureUrl: 'https://via.placeholder.com/200x250/4169E1/FFFFFF?text=牛仔裤',
                season: '四季',
                createTime: new Date().toISOString()
            },
            {
                id: 3,
                userId: 1,
                name: '黑色西装外套',
                type: '外套',
                color: '黑色',
                style: '正式',
                pictureUrl: 'https://via.placeholder.com/200x250/000000/FFFFFF?text=西装外套',
                season: '秋冬',
                createTime: new Date().toISOString()
            }
        ];
    }

    // 场景数据
    getScenes() {
        return [
            { id: 1, name: '校园日常', icon: 'bi-book', description: '适合上课和校园活动的搭配' },
            { id: 2, name: '职场通勤', icon: 'bi-briefcase', description: '专业得体的职场装扮' },
            { id: 3, name: '约会聚会', icon: 'bi-heart', description: '甜美浪漫的约会造型' },
            { id: 4, name: '朋友聚会', icon: 'bi-people', description: '轻松愉快的聚会穿搭' },
            { id: 5, name: '旅行出游', icon: 'bi-suitcase', description: '舒适实用的旅行装备' },
            { id: 6, name: '正式场合', icon: 'bi-star', description: '庄重优雅的正式装扮' }
        ];
    }

    // 风格数据
    getStyles() {
        return [
            '简约风', '甜酷风', '通勤风', '文艺风', '复古风', '运动风', '优雅风', '街头风'
        ];
    }

    // 体型数据
    getBodyTypes() {
        return [
            '梨形', '苹果形', '沙漏形', '矩形', '倒三角形'
        ];
    }

    // 肤色数据
    getSkinColors() {
        return [
            '冷白皮', '暖白皮', '黄皮', '黑皮', '小麦色'
        ];
    }

    // 通用CRUD方法
    getData(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    }

    setData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    addData(key, item) {
        const data = this.getData(key);
        item.id = Date.now();
        data.push(item);
        this.setData(key, data);
        return item;
    }

    updateData(key, id, updates) {
        const data = this.getData(key);
        const index = data.findIndex(item => item.id === id);
        if (index !== -1) {
            data[index] = { ...data[index], ...updates, updateTime: new Date().toISOString() };
            this.setData(key, data);
            return data[index];
        }
        return null;
    }

    deleteData(key, id) {
        const data = this.getData(key);
        const filteredData = data.filter(item => item.id !== id);
        this.setData(key, filteredData);
        return true;
    }

    findData(key, conditions) {
        const data = this.getData(key);
        return data.filter(item => {
            return Object.keys(conditions).every(key => {
                if (key === 'search') {
                    return Object.values(item).some(value => 
                        String(value).toLowerCase().includes(conditions[key].toLowerCase())
                    );
                }
                return item[key] === conditions[key];
            });
        });
    }
}

// 创建全局数据管理器实例
window.dataManager = new DataManager();