/**
 * UI交互模块
 * 处理用户界面交互和显示
 */

const UI = {
    // Toast显示时间
    toastDuration: 3000,
    
    /**
     * 显示Toast通知
     * @param {string} message - 消息内容
     * @param {string} type - 消息类型 (info, success, warning, error)
     */
    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastIcon = document.getElementById('toastIcon');
        const toastMessage = document.getElementById('toastMessage');
        
        if (!toast) return;
        
        // 设置图标
        const iconMap = {
            info: 'assets/icons/info.png',
            success: 'assets/icons/success.png',
            warning: 'assets/icons/warning.png',
            error: 'assets/icons/error.png'
        };
        
        toastIcon.src = iconMap[type] || iconMap.info;
        toastMessage.textContent = message;
        
        // 显示Toast
        toast.classList.add('show');
        
        // 自动隐藏
        setTimeout(() => {
            toast.classList.remove('show');
        }, this.toastDuration);
    },

    /**
     * 切换标签页
     * @param {string} tabName - 标签页名称
     */
    switchTab(tabName) {
        // 更新导航按钮
        const navBtns = document.querySelectorAll('.nav-btn');
        navBtns.forEach(btn => {
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // 更新标签内容
        const tabContents = document.querySelectorAll('.tab-content');
        tabContents.forEach(content => {
            if (content.dataset.content === tabName) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });
    },

    /**
     * 显示文件预览
     * @param {File} file - 文件对象
     * @param {string} previewId - 预览容器ID
     * @param {boolean} isImage - 是否为图片
     */
    async showFilePreview(file, previewId, isImage = false) {
        const preview = document.getElementById(previewId);
        const uploadArea = preview.previousElementSibling;
        
        if (!preview) return;
        
        // 隐藏上传区域，显示预览
        uploadArea.style.display = 'none';
        preview.style.display = 'flex';
        
        if (isImage) {
            // 显示图片预览
            const previewImage = preview.querySelector('.preview-image');
            const dataUrl = await Utils.readFileAsDataURL(file);
            previewImage.src = dataUrl;
        } else {
            // 显示文件图标
            const fileIcon = preview.querySelector('.preview-file-icon');
            if (fileIcon) {
                // 根据文件类型设置不同的图标
                if (Utils.isVideoFile(file)) {
                    fileIcon.src = 'assets/icons/video.png';
                } else if (Utils.isArchiveFile(file)) {
                    fileIcon.src = 'assets/icons/archive.png';
                } else {
                    fileIcon.src = 'assets/icons/file.png';
                }
            }
        }
        
        // 显示文件信息
        const fileName = preview.querySelector('.file-name');
        const fileSize = preview.querySelector('.file-size');
        
        if (fileName) fileName.textContent = file.name;
        if (fileSize) fileSize.textContent = Utils.formatFileSize(file.size);
    },

    /**
     * 隐藏文件预览
     * @param {string} previewId - 预览容器ID
     */
    hideFilePreview(previewId) {
        const preview = document.getElementById(previewId);
        const uploadArea = preview.previousElementSibling;
        
        if (!preview) return;
        
        // 显示上传区域，隐藏预览
        uploadArea.style.display = 'flex';
        preview.style.display = 'none';
        
        // 清空预览内容
        const previewImage = preview.querySelector('.preview-image');
        if (previewImage) previewImage.src = '';
    },

    /**
     * 更新进度条
     * @param {string} containerId - 容器ID
     * @param {number} percentage - 百分比 (0-100)
     * @param {string} text - 显示文本
     */
    updateProgress(containerId, percentage, text = '') {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const fill = container.querySelector('.progress-fill');
        const textEl = container.querySelector('.progress-text');
        
        if (fill) fill.style.width = `${percentage}%`;
        if (textEl && text) textEl.textContent = text;
    },

    /**
     * 显示进度条
     * @param {string} containerId - 容器ID
     */
    showProgress(containerId) {
        const container = document.getElementById(containerId);
        if (container) {
            container.style.display = 'block';
            this.updateProgress(containerId, 0, '准备中...');
        }
    },

    /**
     * 隐藏进度条
     * @param {string} containerId - 容器ID
     */
    hideProgress(containerId) {
        const container = document.getElementById(containerId);
        if (container) container.style.display = 'none';
    },

    /**
     * 显示结果
     * @param {Object} result - 结果对象
     */
    showResult(result) {
        const container = document.getElementById('resultContainer');
        if (!container) return;
        
        container.style.display = 'block';
        
        // 更新结果信息
        const resultFileName = document.getElementById('resultFileName');
        const resultFileSize = document.getElementById('resultFileSize');
        
        if (resultFileName) resultFileName.textContent = result.filename;
        if (resultFileSize) resultFileSize.textContent = Utils.formatFileSize(result.size);
        
        // 滚动到结果区域
        container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },

    /**
     * 隐藏结果
     */
    hideResult() {
        const container = document.getElementById('resultContainer');
        if (container) container.style.display = 'none';
    },

    /**
     * 显示批量处理结果
     * @param {Array} results - 结果数组
     */
    showBatchResult(results) {
        const container = document.getElementById('batchResult');
        const desc = document.getElementById('batchResultDesc');
        
        if (!container) return;
        
        const successCount = results.filter(r => r.success).length;
        const totalCount = results.length;
        
        if (desc) {
            desc.textContent = `成功处理 ${successCount}/${totalCount} 个文件`;
        }
        
        container.style.display = 'block';
        container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },

    /**
     * 隐藏批量处理结果
     */
    hideBatchResult() {
        const container = document.getElementById('batchResult');
        if (container) container.style.display = 'none';
    },

    /**
     * 启用/禁用按钮
     * @param {string} buttonId - 按钮ID
     * @param {boolean} enabled - 是否启用
     */
    setButtonEnabled(buttonId, enabled) {
        const button = document.getElementById(buttonId);
        if (!button) return;
        
        button.disabled = !enabled;
    },

    /**
     * 设置按钮加载状态
     * @param {string} buttonId - 按钮ID
     * @param {boolean} loading - 是否加载中
     * @param {string} loadingText - 加载时显示的文本
     */
    setButtonLoading(buttonId, loading, loadingText = '处理中...') {
        const button = document.getElementById(buttonId);
        if (!button) return;
        
        if (loading) {
            button.disabled = true;
            button.dataset.originalText = button.textContent;
            button.innerHTML = `<div class="loading-spinner"></div>${loadingText}`;
        } else {
            button.disabled = false;
            const originalText = button.dataset.originalText || '确定';
            button.textContent = originalText;
        }
    },

    /**
     * 设置上传区域的拖拽样式
     * @param {HTMLElement} element - 元素
     * @param {boolean} dragOver - 是否拖拽中
     */
    setDragOverStyle(element, dragOver) {
        if (!element) return;
        
        if (dragOver) {
            element.classList.add('drag-over');
        } else {
            element.classList.remove('drag-over');
        }
    },

    /**
     * 初始化拖拽上传
     * @param {string} areaId - 上传区域ID
     * @param {Function} callback - 文件回调函数
     */
    initDragUpload(areaId, callback) {
        const area = document.getElementById(areaId);
        if (!area) return;
        
        area.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setDragOverStyle(area, true);
        });
        
        area.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setDragOverStyle(area, false);
        });
        
        area.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setDragOverStyle(area, false);
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && callback) {
                callback(files[0]);
            }
        });
    },

    /**
     * 初始化批量拖拽上传
     * @param {string} areaId - 上传区域ID
     * @param {Function} callback - 文件回调函数
     */
    initBatchDragUpload(areaId, callback) {
        const area = document.getElementById(areaId);
        if (!area) return;
        
        area.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setDragOverStyle(area, true);
        });
        
        area.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setDragOverStyle(area, false);
        });
        
        area.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.setDragOverStyle(area, false);
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && callback) {
                callback(Array.from(files));
            }
        });
    }
};

// 导出到全局
window.UI = UI;

