/**
 * 工具函数模块
 * 提供通用的辅助函数
 */

const Utils = {
    /**
     * 格式化文件大小
     * @param {number} bytes - 字节数
     * @returns {string} 格式化后的文件大小
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    },

    /**
     * 获取文件扩展名
     * @param {string} filename - 文件名
     * @returns {string} 扩展名（小写，包含点）
     */
    getFileExtension(filename) {
        const lastDot = filename.lastIndexOf('.');
        if (lastDot === -1) return '';
        return filename.slice(lastDot).toLowerCase();
    },

    /**
     * 获取文件名（不含扩展名）
     * @param {string} filename - 完整文件名
     * @returns {string} 不含扩展名的文件名
     */
    getFileNameWithoutExtension(filename) {
        const lastDot = filename.lastIndexOf('.');
        if (lastDot === -1) return filename;
        return filename.slice(0, lastDot);
    },

    /**
     * 生成唯一ID
     * @returns {string} 唯一ID
     */
    generateUniqueId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * 延迟函数
     * @param {number} ms - 延迟毫秒数
     * @returns {Promise} Promise对象
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * 防抖函数
     * @param {Function} func - 要防抖的函数
     * @param {number} wait - 等待时间
     * @returns {Function} 防抖后的函数
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * 节流函数
     * @param {Function} func - 要节流的函数
     * @param {number} limit - 时间限制
     * @returns {Function} 节流后的函数
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * 复制文本到剪贴板
     * @param {string} text - 要复制的文本
     * @returns {Promise<boolean>} 是否成功
     */
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // 降级方案
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (err) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    },

    /**
     * 下载文件
     * @param {Blob} blob - 文件Blob对象
     * @param {string} filename - 文件名
     */
    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // 延迟释放URL对象
        setTimeout(() => URL.revokeObjectURL(url), 100);
    },

    /**
     * 读取文件为ArrayBuffer
     * @param {File} file - 文件对象
     * @returns {Promise<ArrayBuffer>} ArrayBuffer
     */
    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    },

    /**
     * 读取文件为DataURL
     * @param {File} file - 文件对象
     * @returns {Promise<string>} DataURL
     */
    readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    },

    /**
     * 检查是否为图片文件
     * @param {File} file - 文件对象
     * @returns {boolean} 是否为图片
     */
    isImageFile(file) {
        return file && file.type && file.type.startsWith('image/');
    },

    /**
     * 检查是否为视频文件
     * @param {File} file - 文件对象
     * @returns {boolean} 是否为视频
     */
    isVideoFile(file) {
        if (!file) return false;
        if (file.type && file.type.startsWith('video/')) return true;
        
        const videoExtensions = ['.mp4', '.avi', '.mkv', '.mov', '.wmv', '.flv', '.webm', '.m4v', '.mpg', '.mpeg'];
        const ext = this.getFileExtension(file.name);
        return videoExtensions.includes(ext);
    },

    /**
     * 检查是否为压缩包文件
     * @param {File} file - 文件对象
     * @returns {boolean} 是否为压缩包
     */
    isArchiveFile(file) {
        if (!file) return false;
        
        const archiveTypes = [
            'application/zip',
            'application/x-zip-compressed',
            'application/x-rar-compressed',
            'application/x-7z-compressed',
            'application/x-tar',
            'application/gzip',
            'application/x-gzip'
        ];
        
        if (file.type && archiveTypes.includes(file.type)) return true;
        
        const archiveExtensions = ['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2', '.xz', '.cab', '.iso'];
        const ext = this.getFileExtension(file.name);
        return archiveExtensions.includes(ext);
    },

    /**
     * 获取文件类型描述
     * @param {File} file - 文件对象
     * @returns {string} 文件类型描述
     */
    getFileTypeDescription(file) {
        if (this.isImageFile(file)) return '图片文件';
        if (this.isVideoFile(file)) return '视频文件';
        if (this.isArchiveFile(file)) return '压缩包文件';
        return '文件';
    },

    /**
     * 清理文件名（移除非法字符）
     * @param {string} filename - 文件名
     * @returns {string} 清理后的文件名
     */
    sanitizeFilename(filename) {
        // 移除或替换非法字符
        return filename.replace(/[<>:"/\\|?*]/g, '_').replace(/\s+/g, '_');
    },

    /**
     * 获取当前时间戳字符串
     * @returns {string} 时间戳字符串
     */
    getTimestamp() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${year}${month}${day}_${hours}${minutes}${seconds}`;
    },

    /**
     * 创建安全的文件名
     * @param {string} baseName - 基础名称
     * @param {string} extension - 扩展名
     * @returns {string} 安全的文件名
     */
    createSafeFilename(baseName, extension) {
        const safeName = this.sanitizeFilename(baseName);
        const timestamp = this.getTimestamp();
        return `${safeName}_${timestamp}${extension}`;
    }
};

// 导出到全局
window.Utils = Utils;

