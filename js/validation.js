/**
 * 验证模块
 * 处理文件验证和检查
 */

const Validation = {
    /**
     * 验证图片文件
     * @param {File} file - 文件对象
     * @returns {Object} 验证结果 {valid: boolean, error: string}
     */
    validateImageFile(file) {
        if (!file) {
            return { valid: false, error: '请选择图片文件' };
        }

        // 检查文件类型
        if (!Utils.isImageFile(file)) {
            return { valid: false, error: '请选择有效的图片文件（JPG、PNG、BMP、GIF、WebP）' };
        }

        // 检查文件大小（可选，这里不限制）
        // 但是检查是否为0
        if (file.size === 0) {
            return { valid: false, error: '图片文件为空' };
        }

        return { valid: true, error: null };
    },

    /**
     * 验证要隐藏的文件
     * @param {File} file - 文件对象
     * @returns {Object} 验证结果
     */
    validateHiddenFile(file) {
        if (!file) {
            return { valid: false, error: '请选择要隐藏的文件' };
        }

        // 检查文件大小
        if (file.size === 0) {
            return { valid: false, error: '文件为空' };
        }

        // 警告超大文件（仅警告，不阻止）
        const veryLargeSize = 2 * 1024 * 1024 * 1024; // 2GB
        if (file.size > veryLargeSize) {
            console.warn(`文件很大 (${Utils.formatFileSize(file.size)})，处理可能需要较长时间`);
        }

        return { valid: true, error: null };
    },

    /**
     * 验证文件名
     * @param {string} filename - 文件名
     * @returns {Object} 验证结果
     */
    validateFilename(filename) {
        if (!filename || filename.trim() === '') {
            return { valid: false, error: '文件名不能为空' };
        }

        // 检查非法字符
        const illegalChars = /[<>:"/\\|?*]/;
        if (illegalChars.test(filename)) {
            return { valid: false, error: '文件名包含非法字符' };
        }

        return { valid: true, error: null };
    },

    /**
     * 验证批量文件
     * @param {FileList|Array} images - 图片文件列表
     * @param {FileList|Array} files - 要隐藏的文件列表
     * @returns {Object} 验证结果
     */
    validateBatchFiles(images, files) {
        if (!images || images.length === 0) {
            return { valid: false, error: '请至少选择一张图片' };
        }

        if (!files || files.length === 0) {
            return { valid: false, error: '请至少选择一个要隐藏的文件' };
        }

        // 验证每个图片文件
        for (let i = 0; i < images.length; i++) {
            const result = this.validateImageFile(images[i]);
            if (!result.valid) {
                return { valid: false, error: `图片 ${i + 1}: ${result.error}` };
            }
        }

        // 验证每个要隐藏的文件
        for (let i = 0; i < files.length; i++) {
            const result = this.validateHiddenFile(files[i]);
            if (!result.valid) {
                return { valid: false, error: `文件 ${i + 1}: ${result.error}` };
            }
        }

        return { valid: true, error: null };
    },

    /**
     * 检查浏览器兼容性
     * @returns {Object} 兼容性检查结果
     */
    checkBrowserCompatibility() {
        const features = {
            fileReader: typeof FileReader !== 'undefined',
            blob: typeof Blob !== 'undefined',
            arrayBuffer: typeof ArrayBuffer !== 'undefined',
            uint8Array: typeof Uint8Array !== 'undefined'
        };

        const allSupported = Object.values(features).every(v => v);

        return {
            supported: allSupported,
            features: features,
            message: allSupported ? '浏览器支持所有必需功能' : '浏览器不支持某些必需功能'
        };
    },

    /**
     * 获取建议的文件名
     * @param {string} imageName - 图片文件名
     * @param {string} hiddenFileName - 隐藏文件名
     * @returns {string} 建议的文件名
     */
    getSuggestedFilename(imageName, hiddenFileName) {
        const imageBaseName = Utils.getFileNameWithoutExtension(imageName);
        const imageExt = Utils.getFileExtension(imageName);
        const hiddenType = Utils.getFileTypeDescription({ name: hiddenFileName });
        
        return `${imageBaseName}_disguised${imageExt}`;
    }
};

// 导出到全局
window.Validation = Validation;

