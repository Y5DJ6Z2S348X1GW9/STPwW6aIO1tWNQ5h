/**
 * 增强功能模块
 * 提供额外的便利功能
 */

const EnhancedFeatures = {
    // 历史记录存储
    historyKey: 'file-disguiser-history',
    maxHistoryItems: 10,

    /**
     * 初始化增强功能
     */
    init() {
        this.initKeyboardShortcuts();
        this.initPerformanceMonitor();
        this.initFileSizeWarning();
        this.initAutoSave();
        console.log('增强功能已加载');
    },

    /**
     * 初始化键盘快捷键
     */
    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + S - 开始伪装
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                const disguiseBtn = document.getElementById('disguiseBtn');
                if (disguiseBtn && !disguiseBtn.disabled) {
                    disguiseBtn.click();
                }
            }

            // Ctrl/Cmd + R - 重置
            if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
                e.preventDefault();
                const resetBtn = document.getElementById('resetBtn');
                if (resetBtn) {
                    resetBtn.click();
                }
            }

            // Ctrl/Cmd + D - 下载
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault();
                const downloadBtn = document.getElementById('downloadBtn');
                if (downloadBtn && downloadBtn.offsetParent !== null) {
                    downloadBtn.click();
                }
            }

            // ESC - 关闭/取消
            if (e.key === 'Escape') {
                // 可以添加取消操作
            }
        });
    },

    /**
     * 初始化性能监控
     */
    initPerformanceMonitor() {
        // 监控内存使用（如果支持）
        if (performance && performance.memory) {
            setInterval(() => {
                const memUsed = performance.memory.usedJSHeapSize;
                const memLimit = performance.memory.jsHeapSizeLimit;
                const percentage = (memUsed / memLimit) * 100;

                if (percentage > 90) {
                    console.warn('内存使用过高:', percentage.toFixed(2) + '%');
                }
            }, 30000); // 每30秒检查一次
        }
    },

    /**
     * 初始化文件大小警告
     */
    initFileSizeWarning() {
        // 监听文件输入，检查大小
        const checkFileSize = (file) => {
            const largeSizeThreshold = 500 * 1024 * 1024; // 500MB
            const veryLargeSizeThreshold = 2 * 1024 * 1024 * 1024; // 2GB
            const extremeLargeSizeThreshold = 4 * 1024 * 1024 * 1024; // 4GB

            if (file.size > extremeLargeSizeThreshold) {
                UI.showToast(`⚠️ 文件超大 (${Utils.formatFileSize(file.size)})！建议使用专业工具处理`, 'warning');
                console.warn('文件可能超出浏览器处理能力');
            } else if (file.size > veryLargeSizeThreshold) {
                UI.showToast(`⚠️ 文件很大 (${Utils.formatFileSize(file.size)})，将使用流式处理，请耐心等待`, 'warning');
            } else if (file.size > largeSizeThreshold) {
                UI.showToast(`💡 文件较大 (${Utils.formatFileSize(file.size)})，处理中请勿关闭页面`, 'info');
            }
        };

        // 为所有文件输入添加监听
        const fileInput = document.getElementById('fileInput');
        const imageInput = document.getElementById('imageInput');
        
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    checkFileSize(e.target.files[0]);
                }
            });
        }
        
        if (imageInput) {
            imageInput.addEventListener('change', (e) => {
                if (e.target.files[0]) {
                    checkFileSize(e.target.files[0]);
                }
            });
        }
    },

    /**
     * 初始化自动保存输出文件名
     */
    initAutoSave() {
        const outputFileNameInput = document.getElementById('outputFileName');
        if (outputFileNameInput) {
            // 从localStorage加载
            const savedName = localStorage.getItem('last-output-filename');
            if (savedName) {
                outputFileNameInput.placeholder = savedName;
            }

            // 保存到localStorage
            outputFileNameInput.addEventListener('blur', () => {
                const value = outputFileNameInput.value.trim();
                if (value) {
                    localStorage.setItem('last-output-filename', value);
                }
            });
        }
    },

    /**
     * 添加到历史记录
     * @param {Object} record - 记录对象
     */
    addToHistory(record) {
        try {
            let history = this.getHistory();
            
            // 添加新记录
            history.unshift({
                ...record,
                timestamp: new Date().toISOString()
            });

            // 限制数量
            if (history.length > this.maxHistoryItems) {
                history = history.slice(0, this.maxHistoryItems);
            }

            localStorage.setItem(this.historyKey, JSON.stringify(history));
        } catch (e) {
            console.error('保存历史记录失败:', e);
        }
    },

    /**
     * 获取历史记录
     * @returns {Array} 历史记录数组
     */
    getHistory() {
        try {
            const data = localStorage.getItem(this.historyKey);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('读取历史记录失败:', e);
            return [];
        }
    },

    /**
     * 清除历史记录
     */
    clearHistory() {
        try {
            localStorage.removeItem(this.historyKey);
            UI.showToast('历史记录已清除', 'success');
        } catch (e) {
            console.error('清除历史记录失败:', e);
        }
    },

    /**
     * 复制文件信息到剪贴板
     * @param {Object} fileInfo - 文件信息
     */
    async copyFileInfo(fileInfo) {
        const text = `文件名: ${fileInfo.filename}\n大小: ${Utils.formatFileSize(fileInfo.size)}`;
        const success = await Utils.copyToClipboard(text);
        
        if (success) {
            UI.showToast('文件信息已复制到剪贴板', 'success');
        } else {
            UI.showToast('复制失败', 'error');
        }
    },

    /**
     * 检测浏览器和设备信息
     * @returns {Object} 设备信息
     */
    getDeviceInfo() {
        const ua = navigator.userAgent;
        const info = {
            browser: 'Unknown',
            os: 'Unknown',
            mobile: /Mobile|Android|iPhone|iPad/i.test(ua)
        };

        // 检测浏览器
        if (ua.includes('Chrome')) info.browser = 'Chrome';
        else if (ua.includes('Firefox')) info.browser = 'Firefox';
        else if (ua.includes('Safari')) info.browser = 'Safari';
        else if (ua.includes('Edge')) info.browser = 'Edge';

        // 检测操作系统
        if (ua.includes('Windows')) info.os = 'Windows';
        else if (ua.includes('Mac')) info.os = 'macOS';
        else if (ua.includes('Linux')) info.os = 'Linux';
        else if (ua.includes('Android')) info.os = 'Android';
        else if (ua.includes('iOS')) info.os = 'iOS';

        return info;
    },

    /**
     * 性能优化：分块处理大文件
     * @param {File} file - 文件对象
     * @param {number} chunkSize - 块大小
     * @param {Function} callback - 处理回调
     */
    async processInChunks(file, chunkSize, callback) {
        const totalChunks = Math.ceil(file.size / chunkSize);
        
        for (let i = 0; i < totalChunks; i++) {
            const start = i * chunkSize;
            const end = Math.min(start + chunkSize, file.size);
            const chunk = file.slice(start, end);
            
            await callback(chunk, i, totalChunks);
            
            // 让出线程，避免阻塞UI
            await Utils.delay(0);
        }
    },

    /**
     * 预估处理时间
     * @param {number} fileSize - 文件大小（字节）
     * @returns {string} 预估时间描述
     */
    estimateProcessTime(fileSize) {
        // 假设处理速度约为 100MB/秒
        const speedMBps = 100;
        const sizeMB = fileSize / (1024 * 1024);
        const seconds = sizeMB / speedMBps;

        if (seconds < 1) return '少于1秒';
        if (seconds < 60) return `约${Math.ceil(seconds)}秒`;
        
        const minutes = Math.ceil(seconds / 60);
        return `约${minutes}分钟`;
    },

    /**
     * 智能文件名建议
     * @param {string} imageName - 图片名
     * @param {string} hiddenFileName - 隐藏文件名
     * @returns {string} 建议的文件名
     */
    suggestFileName(imageName, hiddenFileName) {
        const imageBase = Utils.getFileNameWithoutExtension(imageName);
        const imageExt = Utils.getFileExtension(imageName);
        const hiddenBase = Utils.getFileNameWithoutExtension(hiddenFileName);
        
        // 如果隐藏文件名比较短，加入到输出文件名中
        if (hiddenBase.length < 20) {
            return `${imageBase}_${hiddenBase}${imageExt}`;
        }
        
        return `${imageBase}_disguised${imageExt}`;
    },

    /**
     * 检查磁盘空间（如果支持）
     * @returns {Promise<Object>} 磁盘空间信息
     */
    async checkDiskSpace() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                    quota: estimate.quota,
                    usage: estimate.usage,
                    available: estimate.quota - estimate.usage,
                    percentage: (estimate.usage / estimate.quota) * 100
                };
            } catch (e) {
                console.error('检查磁盘空间失败:', e);
            }
        }
        return null;
    },

    /**
     * 生成文件指纹（用于验证）
     * @param {ArrayBuffer} buffer - 文件数据
     * @returns {Promise<string>} SHA-256哈希值
     */
    async generateFingerprint(buffer) {
        try {
            if (crypto && crypto.subtle) {
                const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
                const hashArray = Array.from(new Uint8Array(hashBuffer));
                return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            }
        } catch (e) {
            console.error('生成指纹失败:', e);
        }
        return null;
    },

    /**
     * 显示处理统计信息
     * @param {Object} stats - 统计数据
     */
    showStatistics(stats) {
        const message = `
            处理完成统计：
            - 原图大小: ${Utils.formatFileSize(stats.imageSize)}
            - 隐藏文件大小: ${Utils.formatFileSize(stats.hiddenSize)}
            - 输出文件大小: ${Utils.formatFileSize(stats.outputSize)}
            - 处理时间: ${stats.processTime}ms
        `.trim();
        
        console.log(message);
    },

    /**
     * 导出处理记录为JSON
     * @param {Array} records - 记录数组
     */
    exportRecordsAsJSON(records) {
        const data = JSON.stringify(records, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const filename = `file-disguiser-records-${Utils.getTimestamp()}.json`;
        Utils.downloadFile(blob, filename);
    }
};

// 导出到全局
window.EnhancedFeatures = EnhancedFeatures;

// 自动初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => EnhancedFeatures.init());
} else {
    EnhancedFeatures.init();
}

