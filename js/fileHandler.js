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
        // 验证输入
        if (!imageFile || !hiddenFile) {
            throw new Error('图片文件和隐藏文件都不能为空');
        }
        
        if (imageFile.size === 0 || hiddenFile.size === 0) {
            throw new Error('文件大小不能为0');
        }
        
        try {
            const totalSize = imageFile.size + hiddenFile.size;
            console.log(`总文件大小: ${Utils.formatFileSize(totalSize)}`);
            
            // 检查文件大小，选择合适的处理方法
            // 强制对所有大文件使用流式处理
            if (totalSize > this.LARGE_FILE_THRESHOLD) {
                console.log('✓ 检测到大文件，使用流式处理方法');
                console.log(`  图片: ${Utils.formatFileSize(imageFile.size)}`);
                console.log(`  隐藏: ${Utils.formatFileSize(hiddenFile.size)}`);
                return await this.disguiseFileStreaming(imageFile, hiddenFile, options);
            } else {
                console.log('✓ 使用标准处理方法');
                return await this.disguiseFileStandard(imageFile, hiddenFile, options);
            }
        } catch (error) {
            console.error('✗ 文件伪装失败:', error);
            console.error('错误详情:', {
                name: error.name,
                message: error.message,
                stack: error.stack
            });
            
            // 提供更友好和详细的错误信息
            let errorMessage = '文件伪装失败';
            
            if (error.name === 'QuotaExceededError') {
                errorMessage = '浏览器内存不足！建议：\n1) 关闭其他标签页释放内存\n2) 重启浏览器\n3) 尝试Chrome或Edge浏览器\n4) 使用更小的文件';
            } else if (error.message.includes('memory') || error.message.includes('Memory')) {
                errorMessage = '内存不足！文件太大，浏览器无法处理。\n建议使用专业的文件合并工具。';
            } else if (error.message.includes('读取') || error.message.includes('FileReader')) {
                errorMessage = `文件读取失败: ${error.message}\n可能原因：\n1) 文件被占用或锁定\n2) 磁盘读取错误\n3) 浏览器权限不足`;
            } else if (error.message.includes('超时')) {
                errorMessage = '文件读取超时！文件太大或磁盘读取速度慢。\n建议：\n1) 尝试更小的文件\n2) 检查磁盘健康状态\n3) 使用SSD存储';
            } else {
                errorMessage = `${errorMessage}: ${error.message || '未知错误'}`;
            }
            
            throw new Error(errorMessage);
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
            console.log('使用标准方法处理...');
            console.log(`图片大小: ${imageFile.size}, 隐藏文件大小: ${hiddenFile.size}`);
            
            // 直接使用Blob合并，避免内存问题
            // 重要：先图片后压缩包，这样图片可以正常显示，压缩包也能正常解压
            const disguisedBlob = new Blob([imageFile, hiddenFile], { type: imageFile.type });
            
            console.log(`合并后大小: ${disguisedBlob.size}, 预期: ${imageFile.size + hiddenFile.size}`);
            
            // 验证大小
            if (disguisedBlob.size !== imageFile.size + hiddenFile.size) {
                throw new Error(`文件大小不匹配！实际: ${disguisedBlob.size}, 预期: ${imageFile.size + hiddenFile.size}`);
            }
            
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
            
            console.log('=== 开始流式伪装处理 ===');
            console.log('图片文件:', imageFile.name, Utils.formatFileSize(imageFile.size));
            console.log('隐藏文件:', hiddenFile.name, Utils.formatFileSize(hiddenFile.size));
            
            // 根据文件大小动态调整块大小
            const totalSize = imageFile.size + hiddenFile.size;
            let chunkSize;
            
            if (totalSize > 10 * 1024 * 1024 * 1024) { // >10GB
                chunkSize = 50 * 1024 * 1024; // 50MB
            } else if (totalSize > 5 * 1024 * 1024 * 1024) { // >5GB
                chunkSize = 30 * 1024 * 1024; // 30MB
            } else if (totalSize > 2 * 1024 * 1024 * 1024) { // >2GB
                chunkSize = 20 * 1024 * 1024; // 20MB
            } else {
                chunkSize = 10 * 1024 * 1024; // 10MB
            }
            
            console.log('使用块大小:', Utils.formatFileSize(chunkSize));
            
            const chunks = [];
            
            // 1. 读取图片文件（分块）
            console.log('开始读取图片文件...');
            if (progressCallback) progressCallback(10, '正在读取图片文件...');
            
            try {
                const imageChunks = await this.readFileInChunks(imageFile, chunkSize);
                console.log(`图片文件读取完成: ${imageChunks.length} 个块`);
                chunks.push(...imageChunks);
            } catch (error) {
                console.error('图片文件读取失败:', error);
                throw new Error(`图片文件读取失败: ${error.message}`);
            }
            
            // 2. 读取隐藏文件（分块）
            console.log('开始读取隐藏文件...');
            if (progressCallback) progressCallback(50, '正在读取隐藏文件...');
            
            try {
                const hiddenChunks = await this.readFileInChunks(hiddenFile, chunkSize);
                console.log(`隐藏文件读取完成: ${hiddenChunks.length} 个块`);
                chunks.push(...hiddenChunks);
            } catch (error) {
                console.error('隐藏文件读取失败:', error);
                throw new Error(`隐藏文件读取失败: ${error.message}`);
            }
            
            // 3. 合并所有块并验证完整性
            console.log('开始合并文件...');
            if (progressCallback) progressCallback(90, '正在合并文件...');
            
            try {
                // 使用Blob直接合并所有块
                const disguisedBlob = new Blob(chunks, { type: imageFile.type });
                console.log('文件合并完成，总大小:', Utils.formatFileSize(disguisedBlob.size));
                
                // 验证大小（严格检查）
                const expectedSize = imageFile.size + hiddenFile.size;
                if (disguisedBlob.size !== expectedSize) {
                    const diff = Math.abs(disguisedBlob.size - expectedSize);
                    throw new Error(`文件大小不匹配！预期: ${Utils.formatFileSize(expectedSize)}, 实际: ${Utils.formatFileSize(disguisedBlob.size)}, 差异: ${Utils.formatFileSize(diff)}`);
                }
                
                // 验证数据完整性（检查前几个字节和后几个字节）
                console.log('验证数据完整性...');
                const verifySize = Math.min(1024, imageFile.size); // 验证前1KB
                const verifyBuffer = await disguisedBlob.slice(0, verifySize).arrayBuffer();
                const verifyBytes = new Uint8Array(verifyBuffer);
                
                // 验证图片头部（应该与原图片一致）
                const originalImageStart = await imageFile.slice(0, verifySize).arrayBuffer();
                const originalImageBytes = new Uint8Array(originalImageStart);
                
                let headerMatch = true;
                for (let i = 0; i < verifySize; i++) {
                    if (verifyBytes[i] !== originalImageBytes[i]) {
                        headerMatch = false;
                        console.error(`图片头部第 ${i} 字节不匹配: ${verifyBytes[i]} != ${originalImageBytes[i]}`);
                        break;
                    }
                }
                
                if (!headerMatch) {
                    throw new Error('数据完整性验证失败：图片头部损坏');
                }
                
                console.log('✓ 图片头部验证通过');
                
                // 验证隐藏文件尾部
                const hiddenVerifySize = Math.min(1024, hiddenFile.size);
                const endOffset = disguisedBlob.size - hiddenVerifySize;
                const endBuffer = await disguisedBlob.slice(endOffset).arrayBuffer();
                const endBytes = new Uint8Array(endBuffer);
                
                const originalHiddenEnd = await hiddenFile.slice(-hiddenVerifySize).arrayBuffer();
                const originalHiddenBytes = new Uint8Array(originalHiddenEnd);
                
                let tailMatch = true;
                for (let i = 0; i < hiddenVerifySize; i++) {
                    if (endBytes[i] !== originalHiddenBytes[i]) {
                        tailMatch = false;
                        console.error(`隐藏文件尾部第 ${i} 字节不匹配: ${endBytes[i]} != ${originalHiddenBytes[i]}`);
                        break;
                    }
                }
                
                if (!tailMatch) {
                    throw new Error('数据完整性验证失败：隐藏文件尾部损坏');
                }
                
                console.log('✓ 隐藏文件尾部验证通过');
                console.log('✓ 数据完整性验证全部通过！');
                
                if (progressCallback) progressCallback(100, '完成！');
                
                console.log('=== 流式伪装处理完成 ===');
                return disguisedBlob;
            } catch (error) {
                console.error('文件合并失败:', error);
                throw new Error(`文件合并失败: ${error.message}`);
            }
        } catch (error) {
            console.error('流式伪装失败:', error);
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
        const totalChunks = Math.ceil(file.size / chunkSize);
        let currentChunk = 0;
        
        console.log(`开始分块读取: ${file.name}, 总大小: ${Utils.formatFileSize(file.size)}, 分为 ${totalChunks} 块`);
        
        while (offset < file.size) {
            currentChunk++;
            const end = Math.min(offset + chunkSize, file.size);
            const chunk = file.slice(offset, end);
            
            console.log(`读取块 ${currentChunk}/${totalChunks}: ${offset} - ${end}`);
            
            // 读取这一块（带重试机制）
            let retries = 3;
            let buffer = null;
            
            while (retries > 0 && !buffer) {
                try {
                    buffer = await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        
                        reader.onload = (e) => {
                            if (e.target.result) {
                                resolve(e.target.result);
                            } else {
                                reject(new Error('读取结果为空'));
                            }
                        };
                        
                        reader.onerror = (e) => {
                            console.error('FileReader错误:', e);
                            reject(new Error(`文件读取失败: ${reader.error?.message || '未知错误'}`));
                        };
                        
                        reader.onabort = () => {
                            reject(new Error('文件读取被中止'));
                        };
                        
                        // 设置超时（30秒）
                        const timeout = setTimeout(() => {
                            reader.abort();
                            reject(new Error('文件读取超时'));
                        }, 30000);
                        
                        reader.onloadend = () => {
                            clearTimeout(timeout);
                        };
                        
                        reader.readAsArrayBuffer(chunk);
                    });
                } catch (error) {
                    retries--;
                    console.warn(`读取块 ${currentChunk} 失败，剩余重试次数: ${retries}`, error);
                    
                    if (retries === 0) {
                        throw new Error(`分块读取失败 (块 ${currentChunk}/${totalChunks}): ${error.message}`);
                    }
                    
                    // 等待一下再重试
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }
            
            if (buffer) {
                chunks.push(new Uint8Array(buffer));
                offset = end;
                
                // 释放一下线程，避免阻塞UI
                await new Promise(resolve => setTimeout(resolve, 10));
            }
        }
        
        console.log(`文件读取完成: ${chunks.length} 个块`);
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

