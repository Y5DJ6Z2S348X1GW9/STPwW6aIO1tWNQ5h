/**
 * 文件处理模块
 * 处理文件伪装的核心逻辑
 */

const FileHandler = {
    // 大文件阈值 (500MB)
    LARGE_FILE_THRESHOLD: 500 * 1024 * 1024,
    
    /**
     * 伪装文件 - 核心功能（自动选择最佳方法）
     * @param {File} imageFile - 图片文件
     * @param {File} hiddenFile - 要隐藏的文件
     * @param {Object} options - 选项
     * @returns {Promise<Blob>} 伪装后的文件Blob
     */
    async disguiseFile(imageFile, hiddenFile, options = {}) {
        try {
            const totalSize = imageFile.size + hiddenFile.size;
            
            // 检查文件大小，选择合适的处理方法
            if (totalSize > this.LARGE_FILE_THRESHOLD) {
                console.log('检测到大文件，使用流式处理...');
                return await this.disguiseFileStreaming(imageFile, hiddenFile, options);
            } else {
                console.log('使用标准处理方法...');
                return await this.disguiseFileStandard(imageFile, hiddenFile, options);
            }
        } catch (error) {
            console.error('文件伪装失败:', error);
            
            // 提供更友好的错误信息
            if (error.name === 'QuotaExceededError' || error.message.includes('memory')) {
                throw new Error('文件太大，浏览器内存不足。建议：1) 使用更小的文件 2) 尝试其他浏览器 3) 增加浏览器内存限制');
            }
            
            throw new Error(`文件伪装失败: ${error.message || '未知错误'}`);
        }
    },

    /**
     * 标准伪装方法（适用于小文件）
     * @param {File} imageFile - 图片文件
     * @param {File} hiddenFile - 要隐藏的文件
     * @param {Object} options - 选项
     * @returns {Promise<Blob>} 伪装后的文件Blob
     */
    async disguiseFileStandard(imageFile, hiddenFile, options = {}) {
        try {
            // 读取图片文件的完整二进制数据
            const imageBuffer = await Utils.readFileAsArrayBuffer(imageFile);
            
            // 读取要隐藏文件的完整二进制数据
            const hiddenBuffer = await Utils.readFileAsArrayBuffer(hiddenFile);
            
            // 创建新的Uint8Array来存储合并后的数据
            const imageBytes = new Uint8Array(imageBuffer);
            const hiddenBytes = new Uint8Array(hiddenBuffer);
            
            // 计算总大小
            const totalSize = imageBytes.length + hiddenBytes.length;
            
            // 创建合并后的数组
            const combinedBytes = new Uint8Array(totalSize);
            
            // 首先复制图片数据
            combinedBytes.set(imageBytes, 0);
            
            // 然后追加隐藏文件数据
            combinedBytes.set(hiddenBytes, imageBytes.length);
            
            // 创建Blob对象，使用图片的MIME类型
            const disguisedBlob = new Blob([combinedBytes], { type: imageFile.type });
            
            return disguisedBlob;
        } catch (error) {
            throw error;
        }
    },

    /**
     * 流式伪装方法（适用于大文件）
     * @param {File} imageFile - 图片文件
     * @param {File} hiddenFile - 要隐藏的文件
     * @param {Object} options - 选项
     * @returns {Promise<Blob>} 伪装后的文件Blob
     */
    async disguiseFileStreaming(imageFile, hiddenFile, options = {}) {
        try {
            const progressCallback = options.progressCallback;
            
            // 使用分块读取，避免内存溢出
            const chunkSize = 10 * 1024 * 1024; // 10MB 每块
            const chunks = [];
            
            // 1. 读取图片文件（分块）
            if (progressCallback) progressCallback(10, '正在读取图片文件...');
            const imageChunks = await this.readFileInChunks(imageFile, chunkSize);
            chunks.push(...imageChunks);
            
            // 2. 读取隐藏文件（分块）
            if (progressCallback) progressCallback(50, '正在读取隐藏文件...');
            const hiddenChunks = await this.readFileInChunks(hiddenFile, chunkSize);
            chunks.push(...hiddenChunks);
            
            // 3. 合并所有块
            if (progressCallback) progressCallback(90, '正在合并文件...');
            const disguisedBlob = new Blob(chunks, { type: imageFile.type });
            
            if (progressCallback) progressCallback(100, '完成！');
            
            return disguisedBlob;
        } catch (error) {
            throw error;
        }
    },

    /**
     * 分块读取文件
     * @param {File} file - 文件对象
     * @param {number} chunkSize - 块大小
     * @returns {Promise<Array<Uint8Array>>} 文件块数组
     */
    async readFileInChunks(file, chunkSize) {
        const chunks = [];
        let offset = 0;
        
        while (offset < file.size) {
            const end = Math.min(offset + chunkSize, file.size);
            const chunk = file.slice(offset, end);
            
            // 读取这一块
            const buffer = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsArrayBuffer(chunk);
            });
            
            chunks.push(new Uint8Array(buffer));
            offset = end;
            
            // 释放一下线程，避免阻塞UI
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        
        return chunks;
    },

    /**
     * 批量伪装文件
     * @param {Array<File>} imageFiles - 图片文件数组
     * @param {Array<File>} hiddenFiles - 要隐藏的文件数组
     * @param {Function} progressCallback - 进度回调函数
     * @returns {Promise<Array>} 伪装后的文件数组
     */
    async disguiseFileBatch(imageFiles, hiddenFiles, progressCallback = null) {
        const results = [];
        const totalPairs = Math.min(imageFiles.length, hiddenFiles.length);
        
        for (let i = 0; i < totalPairs; i++) {
            try {
                // 更新进度
                if (progressCallback) {
                    progressCallback({
                        current: i + 1,
                        total: totalPairs,
                        status: 'processing',
                        imageName: imageFiles[i].name,
                        fileName: hiddenFiles[i].name
                    });
                }
                
                // 执行伪装
                const disguisedBlob = await this.disguiseFile(imageFiles[i], hiddenFiles[i]);
                
                // 生成文件名
                const imageExt = Utils.getFileExtension(imageFiles[i].name);
                const imageBaseName = Utils.getFileNameWithoutExtension(imageFiles[i].name);
                const outputFilename = `${imageBaseName}_disguised${imageExt}`;
                
                results.push({
                    blob: disguisedBlob,
                    filename: outputFilename,
                    originalImage: imageFiles[i].name,
                    originalFile: hiddenFiles[i].name,
                    size: disguisedBlob.size,
                    success: true
                });
                
                // 添加小延迟，避免浏览器卡顿
                await Utils.delay(10);
                
            } catch (error) {
                console.error(`批量处理失败 (${i + 1}/${totalPairs}):`, error);
                results.push({
                    blob: null,
                    filename: null,
                    originalImage: imageFiles[i].name,
                    originalFile: hiddenFiles[i].name,
                    error: error.message,
                    success: false
                });
            }
        }
        
        // 最终进度
        if (progressCallback) {
            progressCallback({
                current: totalPairs,
                total: totalPairs,
                status: 'completed'
            });
        }
        
        return results;
    },

    /**
     * 提取隐藏的文件（仅用于验证，实际使用中用户需要手动改后缀名）
     * @param {File} disguisedFile - 伪装文件
     * @param {number} originalImageSize - 原始图片大小
     * @returns {Promise<Blob>} 提取出的隐藏文件
     */
    async extractHiddenFile(disguisedFile, originalImageSize) {
        try {
            const buffer = await Utils.readFileAsArrayBuffer(disguisedFile);
            const bytes = new Uint8Array(buffer);
            
            // 提取隐藏文件部分（图片大小之后的数据）
            const hiddenBytes = bytes.slice(originalImageSize);
            
            return new Blob([hiddenBytes]);
        } catch (error) {
            console.error('提取隐藏文件失败:', error);
            throw new Error(`提取失败: ${error.message}`);
        }
    },

    /**
     * 验证伪装文件的完整性
     * @param {Blob} disguisedBlob - 伪装后的Blob
     * @param {number} expectedImageSize - 预期的图片大小
     * @param {number} expectedHiddenSize - 预期的隐藏文件大小
     * @returns {Promise<Object>} 验证结果
     */
    async verifyDisguisedFile(disguisedBlob, expectedImageSize, expectedHiddenSize) {
        try {
            const actualSize = disguisedBlob.size;
            const expectedSize = expectedImageSize + expectedHiddenSize;
            
            const isValid = actualSize === expectedSize;
            
            return {
                valid: isValid,
                actualSize: actualSize,
                expectedSize: expectedSize,
                imageSize: expectedImageSize,
                hiddenSize: expectedHiddenSize,
                message: isValid ? '文件完整性验证通过' : '文件大小不匹配'
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message,
                message: '验证失败'
            };
        }
    },

    /**
     * 获取文件的二进制签名（前几个字节）
     * @param {File} file - 文件对象
     * @param {number} length - 读取长度
     * @returns {Promise<string>} 十六进制签名字符串
     */
    async getFileSignature(file, length = 16) {
        try {
            const buffer = await Utils.readFileAsArrayBuffer(file.slice(0, length));
            const bytes = new Uint8Array(buffer);
            return Array.from(bytes)
                .map(b => b.toString(16).padStart(2, '0'))
                .join(' ')
                .toUpperCase();
        } catch (error) {
            console.error('获取文件签名失败:', error);
            return '';
        }
    }
};

// 导出到全局
window.FileHandler = FileHandler;

