/**
 * UI增强模块
 * 提供额外的UI交互和动画效果
 */

const UIEnhancements = {
    /**
     * 初始化UI增强功能
     */
    init() {
        this.initShortcutsPanel();
        this.initSmoothScroll();
        this.initFileDropAnimation();
        this.initProgressRing();
        console.log('UI增强功能已加载');
    },

    /**
     * 初始化快捷键面板
     */
    initShortcutsPanel() {
        const toggle = document.getElementById('shortcutsToggle');
        const content = document.getElementById('shortcutsContent');
        
        if (!toggle || !content) return;

        let isOpen = false;

        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            isOpen = !isOpen;
            content.style.display = isOpen ? 'block' : 'none';
        });

        // 点击其他地方关闭
        document.addEventListener('click', (e) => {
            if (isOpen && !content.contains(e.target)) {
                isOpen = false;
                content.style.display = 'none';
            }
        });

        // ESC关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isOpen) {
                isOpen = false;
                content.style.display = 'none';
            }
        });
    },

    /**
     * 初始化平滑滚动
     */
    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    },

    /**
     * 初始化文件拖放动画
     */
    initFileDropAnimation() {
        const uploadAreas = document.querySelectorAll('.upload-area');
        
        uploadAreas.forEach(area => {
            // 添加脉冲动画类
            area.addEventListener('dragenter', () => {
                area.style.animation = 'pulse 1s ease infinite';
            });

            area.addEventListener('dragleave', () => {
                area.style.animation = '';
            });

            area.addEventListener('drop', () => {
                area.style.animation = '';
                // 添加成功动画
                area.style.transform = 'scale(1.05)';
                setTimeout(() => {
                    area.style.transform = '';
                }, 200);
            });
        });
    },

    /**
     * 初始化进度环
     */
    initProgressRing() {
        // 可以为进度条添加更炫酷的效果
        const progressFills = document.querySelectorAll('.progress-fill');
        
        progressFills.forEach(fill => {
            const observer = new MutationObserver(() => {
                // 添加闪光效果
                if (fill.style.width === '100%') {
                    fill.style.animation = 'shimmer 0.5s ease';
                    setTimeout(() => {
                        fill.style.animation = '';
                    }, 500);
                }
            });

            observer.observe(fill, {
                attributes: true,
                attributeFilter: ['style']
            });
        });
    },

    /**
     * 显示加载覆盖层
     * @param {string} text - 显示文本
     * @param {string} subtext - 副文本
     */
    showLoadingOverlay(text = '处理中...', subtext = '请稍候') {
        // 检查是否已存在
        let overlay = document.getElementById('loadingOverlay');
        
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'loadingOverlay';
            overlay.className = 'loading-overlay';
            overlay.innerHTML = `
                <div class="loading-content">
                    <div class="loading-spinner-large"></div>
                    <div class="loading-text">${text}</div>
                    <div class="loading-subtext">${subtext}</div>
                </div>
            `;
            document.body.appendChild(overlay);
        } else {
            overlay.querySelector('.loading-text').textContent = text;
            overlay.querySelector('.loading-subtext').textContent = subtext;
            overlay.style.display = 'flex';
        }

        // 防止滚动
        document.body.style.overflow = 'hidden';
    },

    /**
     * 隐藏加载覆盖层
     */
    hideLoadingOverlay() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
        document.body.style.overflow = '';
    },

    /**
     * 创建成功标记动画
     * @param {HTMLElement} container - 容器元素
     */
    createSuccessCheckmark(container) {
        const svg = `
            <svg class="success-checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                <circle class="success-checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
                <path class="success-checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
            </svg>
        `;
        
        if (container) {
            container.innerHTML = svg + container.innerHTML;
        }
    },

    /**
     * 添加文件类型标签
     * @param {File} file - 文件对象
     * @returns {string} HTML标签
     */
    createFileTypeTag(file) {
        let icon = 'file.png';
        let label = '文件';

        if (Utils.isImageFile(file)) {
            icon = 'image-upload.png';
            label = '图片';
        } else if (Utils.isVideoFile(file)) {
            icon = 'video.png';
            label = '视频';
        } else if (Utils.isArchiveFile(file)) {
            icon = 'archive.png';
            label = '压缩包';
        }

        return `
            <div class="file-type-tag">
                <img src="assets/icons/${icon}" alt="${label}">
                <span>${label}</span>
            </div>
        `;
    },

    /**
     * 显示统计卡片
     * @param {Object} stats - 统计数据
     * @param {string} containerId - 容器ID
     */
    showStatsCards(stats, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const html = `
            <div class="stats-grid">
                <div class="stat-card">
                    <span class="stat-value">${stats.total || 0}</span>
                    <span class="stat-label">处理文件</span>
                </div>
                <div class="stat-card">
                    <span class="stat-value">${stats.success || 0}</span>
                    <span class="stat-label">成功</span>
                </div>
                <div class="stat-card">
                    <span class="stat-value">${stats.failed || 0}</span>
                    <span class="stat-label">失败</span>
                </div>
                <div class="stat-card">
                    <span class="stat-value">${stats.formattedSize || '0 B'}</span>
                    <span class="stat-label">总大小</span>
                </div>
            </div>
        `;

        container.innerHTML = html;
    },

    /**
     * 创建空状态显示
     * @param {string} title - 标题
     * @param {string} desc - 描述
     * @param {string} icon - 图标路径
     * @returns {string} HTML
     */
    createEmptyState(title, desc, icon = 'assets/icons/info.png') {
        return `
            <div class="empty-state">
                <img src="${icon}" alt="空" class="empty-state-icon">
                <h3 class="empty-state-title">${title}</h3>
                <p class="empty-state-desc">${desc}</p>
            </div>
        `;
    },

    /**
     * 添加徽章
     * @param {string} text - 文本
     * @param {string} type - 类型 (primary, success, warning, danger)
     * @returns {string} HTML
     */
    createBadge(text, type = 'primary') {
        return `<span class="badge badge-${type}">${text}</span>`;
    },

    /**
     * 平滑数字动画
     * @param {HTMLElement} element - 元素
     * @param {number} target - 目标值
     * @param {number} duration - 持续时间
     */
    animateNumber(element, target, duration = 1000) {
        const start = parseInt(element.textContent) || 0;
        const increment = (target - start) / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= target) || (increment < 0 && current <= target)) {
                element.textContent = target;
                clearInterval(timer);
            } else {
                element.textContent = Math.round(current);
            }
        }, 16);
    },

    /**
     * 粒子效果
     * @param {HTMLElement} element - 元素
     */
    createParticleEffect(element) {
        const rect = element.getBoundingClientRect();
        const particles = 20;

        for (let i = 0; i < particles; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'fixed';
            particle.style.left = rect.left + rect.width / 2 + 'px';
            particle.style.top = rect.top + rect.height / 2 + 'px';
            particle.style.width = '4px';
            particle.style.height = '4px';
            particle.style.borderRadius = '50%';
            particle.style.background = `hsl(${Math.random() * 360}, 70%, 60%)`;
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '9999';
            
            document.body.appendChild(particle);

            const angle = (Math.PI * 2 * i) / particles;
            const velocity = 2 + Math.random() * 2;
            let x = 0, y = 0;
            let opacity = 1;

            const animate = () => {
                x += Math.cos(angle) * velocity;
                y += Math.sin(angle) * velocity + 0.5;
                opacity -= 0.02;

                particle.style.transform = `translate(${x}px, ${y}px)`;
                particle.style.opacity = opacity;

                if (opacity > 0) {
                    requestAnimationFrame(animate);
                } else {
                    document.body.removeChild(particle);
                }
            };

            animate();
        }
    },

    /**
     * 震动反馈（如果支持）
     * @param {number|Array} pattern - 震动模式
     */
    vibrate(pattern = 200) {
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    },

    /**
     * 页面可见性变化处理
     * @param {Function} onVisible - 可见时回调
     * @param {Function} onHidden - 隐藏时回调
     */
    onVisibilityChange(onVisible, onHidden) {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                if (onHidden) onHidden();
            } else {
                if (onVisible) onVisible();
            }
        });
    }
};

// 导出到全局
window.UIEnhancements = UIEnhancements;

// 自动初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => UIEnhancements.init());
} else {
    UIEnhancements.init();
}

