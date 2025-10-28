/**
 * 高级验证模块
 * 提供更深入的文件验证和完整性检查
 */

const AdvancedValidation = {
    /**
     * 验证压缩包文件完整性
     * @param {File} file - 文件对象
     * @returns {Promise<Object>} 验证结果
     */
    async validateArchiveIntegrity(file) {
        try {
            const buffer = await Utils.readFileAsArrayBuffer(file);
            const bytes = new Uint8Array(buffer);
            
            // 检查常见压缩格式的文件头
            const signatures = {
                zip: [0x50, 0x4B],  // PK
                rar: [0x52, 0x61, 0x72, 0x21],  // Rar!
                '7z': [0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C],
                tar: [0x75, 0x73, 0x74, 0x61, 0x72],  // ustar (在偏移257处)
                gz: [0x1F, 0x8B],
                bz2: [0x42, 0x5A, 0x68]  // BZh
            };

            for (const [format, signature] of Object.entries(signatures)) {
                let match = true;
                let offset = format === 'tar' ? 257 : 0;
                
                for (let i = 0; i < signature.length; i++) {
                    if (bytes[offset + i] !== signature[i]) {
                        match = false;
                        break;
                    }
                }
                
                if (match) {
                    return {
                        valid: true,
                        format: format,
                        message: `检测到${format.toUpperCase()}格式`
                    };
                }
            }

            return {
                valid: true,
                format: 'unknown',
                message: '未识别的压缩格式，但仍可处理'
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message,
                message: '文件读取失败'
            };
        }
    },

    /**
     * 验证视频文件完整性
     * @param {File} file - 文件对象
     * @returns {Promise<Object>} 验证结果
     */
    async validateVideoIntegrity(file) {
        try {
            const buffer = await Utils.readFileAsArrayBuffer(file);
            const bytes = new Uint8Array(buffer);
            
            // 检查常见视频格式的文件头
            const signatures = {
                mp4: [[0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70],
                      [0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70]],
                avi: [[0x52, 0x49, 0x46, 0x46]],  // RIFF
                mkv: [[0x1A, 0x45, 0xDF, 0xA3]],
                mov: [[0x00, 0x00, 0x00, 0x14, 0x66, 0x74, 0x79, 0x70, 0x71, 0x74]],
                flv: [[0x46, 0x4C, 0x56]],  // FLV
                wmv: [[0x30, 0x26, 0xB2, 0x75, 0x8E, 0x66, 0xCF, 0x11]]
            };

            for (const [format, sigs] of Object.entries(signatures)) {
                for (const signature of sigs) {
                    let match = true;
                    for (let i = 0; i < signature.length; i++) {
                        if (bytes[i] !== signature[i]) {
                            match = false;
                            break;
                        }
                    }
                    
                    if (match) {
                        return {
                            valid: true,
                            format: format,
                            message: `检测到${format.toUpperCase()}格式`
                        };
                    }
                }
            }

            return {
                valid: true,
                format: 'unknown',
                message: '未识别的视频格式，但仍可处理'
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message,
                message: '文件读取失败'
            };
        }
    },

    /**
     * 深度验证伪装文件
     * @param {Blob} disguisedBlob - 伪装后的Blob
     * @param {File} originalImage - 原图片
     * @param {File} originalHidden - 原隐藏文件
     * @returns {Promise<Object>} 验证结果
     */
    async deepValidateDisguisedFile(disguisedBlob, originalImage, originalHidden) {
        try {
            const results = {
                sizeCheck: false,
                imageHeaderCheck: false,
                hiddenDataCheck: false,
                integrityScore: 0
            };

            // 1. 大小检查
            const expectedSize = originalImage.size + originalHidden.size;
            results.sizeCheck = disguisedBlob.size === expectedSize;
            if (results.sizeCheck) results.integrityScore += 40;

            // 2. 图片头检查
            const disguisedBuffer = await Utils.readFileAsArrayBuffer(disguisedBlob);
            const imageBuffer = await Utils.readFileAsArrayBuffer(originalImage);
            
            const disguisedBytes = new Uint8Array(disguisedBuffer);
            const imageBytes = new Uint8Array(imageBuffer);
            
            // 检查前256字节是否一致（图片头）
            let headerMatch = true;
            const checkLength = Math.min(256, imageBytes.length);
            for (let i = 0; i < checkLength; i++) {
                if (disguisedBytes[i] !== imageBytes[i]) {
                    headerMatch = false;
                    break;
                }
            }
            results.imageHeaderCheck = headerMatch;
            if (results.imageHeaderCheck) results.integrityScore += 30;

            // 3. 隐藏数据检查
            const hiddenStart = originalImage.size;
            const hiddenBuffer = await Utils.readFileAsArrayBuffer(originalHidden);
            const hiddenBytes = new Uint8Array(hiddenBuffer);
            
            let hiddenMatch = true;
            const hiddenCheckLength = Math.min(256, hiddenBytes.length);
            for (let i = 0; i < hiddenCheckLength; i++) {
                if (disguisedBytes[hiddenStart + i] !== hiddenBytes[i]) {
                    hiddenMatch = false;
                    break;
                }
            }
            results.hiddenDataCheck = hiddenMatch;
            if (results.hiddenDataCheck) results.integrityScore += 30;

            return {
                valid: results.integrityScore >= 70,
                score: results.integrityScore,
                details: results,
                message: results.integrityScore >= 90 ? '完美' : 
                        results.integrityScore >= 70 ? '良好' : '可能存在问题'
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message,
                message: '验证过程出错'
            };
        }
    },

    /**
     * 检查文件是否已经是伪装文件
     * @param {File} file - 文件对象
     * @returns {Promise<Object>} 检查结果
     */
    async checkIfDisguised(file) {
        try {
            if (!Utils.isImageFile(file)) {
                return { isDisguised: false, message: '不是图片文件' };
            }

            const buffer = await Utils.readFileAsArrayBuffer(file);
            const bytes = new Uint8Array(buffer);
            
            // 检查图片结束标记后是否还有数据
            // JPEG: 0xFF 0xD9
            // PNG: 0x49 0x45 0x4E 0x44 0xAE 0x42 0x60 0x82
            
            let imageEndPos = -1;
            
            // 检查JPEG结束标记
            for (let i = bytes.length - 1; i >= 1; i--) {
                if (bytes[i - 1] === 0xFF && bytes[i] === 0xD9) {
                    imageEndPos = i + 1;
                    break;
                }
            }
            
            // 检查PNG结束标记
            if (imageEndPos === -1) {
                for (let i = 0; i < bytes.length - 7; i++) {
                    if (bytes[i] === 0x49 && bytes[i + 1] === 0x45 && 
                        bytes[i + 2] === 0x4E && bytes[i + 3] === 0x44) {
                        imageEndPos = i + 8;
                        break;
                    }
                }
            }

            if (imageEndPos > 0 && imageEndPos < bytes.length - 100) {
                const extraDataSize = bytes.length - imageEndPos;
                return {
                    isDisguised: true,
                    imageSize: imageEndPos,
                    extraDataSize: extraDataSize,
                    message: `可能包含隐藏数据 (${Utils.formatFileSize(extraDataSize)})`
                };
            }

            return { isDisguised: false, message: '未检测到隐藏数据' };
        } catch (error) {
            return {
                isDisguised: false,
                error: error.message,
                message: '检查过程出错'
            };
        }
    },

    /**
     * 批量验证文件
     * @param {Array<File>} files - 文件数组
     * @param {Function} progressCallback - 进度回调
     * @returns {Promise<Array>} 验证结果数组
     */
    async batchValidate(files, progressCallback = null) {
        const results = [];
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            if (progressCallback) {
                progressCallback(i + 1, files.length, file.name);
            }

            let validation;
            if (Utils.isArchiveFile(file)) {
                validation = await this.validateArchiveIntegrity(file);
            } else if (Utils.isVideoFile(file)) {
                validation = await this.validateVideoIntegrity(file);
            } else {
                validation = { valid: true, message: '未验证文件类型' };
            }

            results.push({
                file: file.name,
                ...validation
            });

            await Utils.delay(10);
        }

        return results;
    }
};

// 导出到全局
window.AdvancedValidation = AdvancedValidation;

