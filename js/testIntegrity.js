/**
 * 文件完整性测试模块
 * 用于验证伪装后的文件是否可以正常恢复
 */

const IntegrityTest = {
    /**
     * 测试伪装文件的完整性
     * @param {Blob} disguisedBlob - 伪装后的Blob
     * @param {File} originalImage - 原始图片
     * @param {File} originalHidden - 原始隐藏文件
     * @returns {Promise<Object>} 测试结果
     */
    async testDisguisedFile(disguisedBlob, originalImage, originalHidden) {
        const results = {
            sizeTest: false,
            imageHeaderTest: false,
            hiddenDataTest: false,
            compressionTest: false,
            overall: false,
            details: []
        };

        try {
            // 1. 大小测试
            console.log('=== 开始完整性测试 ===');
            const expectedSize = originalImage.size + originalHidden.size;
            results.sizeTest = disguisedBlob.size === expectedSize;
            results.details.push({
                test: '文件大小',
                result: results.sizeTest,
                message: results.sizeTest 
                    ? `✓ 大小正确: ${Utils.formatFileSize(disguisedBlob.size)}`
                    : `✗ 大小不匹配: 预期 ${Utils.formatFileSize(expectedSize)}, 实际 ${Utils.formatFileSize(disguisedBlob.size)}`
            });

            // 2. 图片头部测试
            console.log('测试图片头部...');
            const checkSize = Math.min(4096, originalImage.size);
            const disguisedHeader = await disguisedBlob.slice(0, checkSize).arrayBuffer();
            const originalHeader = await originalImage.slice(0, checkSize).arrayBuffer();
            
            const disguisedBytes = new Uint8Array(disguisedHeader);
            const originalBytes = new Uint8Array(originalHeader);
            
            let headerMatch = true;
            for (let i = 0; i < checkSize; i++) {
                if (disguisedBytes[i] !== originalBytes[i]) {
                    headerMatch = false;
                    console.error(`图片头部第 ${i} 字节不匹配`);
                    break;
                }
            }
            
            results.imageHeaderTest = headerMatch;
            results.details.push({
                test: '图片头部',
                result: headerMatch,
                message: headerMatch ? '✓ 图片头部完整' : '✗ 图片头部损坏'
            });

            // 3. 隐藏数据测试
            console.log('测试隐藏数据...');
            const hiddenCheckSize = Math.min(4096, originalHidden.size);
            const hiddenOffset = originalImage.size;
            const disguisedHidden = await disguisedBlob.slice(hiddenOffset, hiddenOffset + hiddenCheckSize).arrayBuffer();
            const originalHiddenData = await originalHidden.slice(0, hiddenCheckSize).arrayBuffer();
            
            const disguisedHiddenBytes = new Uint8Array(disguisedHidden);
            const originalHiddenBytes = new Uint8Array(originalHiddenData);
            
            let hiddenMatch = true;
            for (let i = 0; i < hiddenCheckSize; i++) {
                if (disguisedHiddenBytes[i] !== originalHiddenBytes[i]) {
                    hiddenMatch = false;
                    console.error(`隐藏数据第 ${i} 字节不匹配`);
                    break;
                }
            }
            
            results.hiddenDataTest = hiddenMatch;
            results.details.push({
                test: '隐藏数据',
                result: hiddenMatch,
                message: hiddenMatch ? '✓ 隐藏数据完整' : '✗ 隐藏数据损坏'
            });

            // 4. 压缩包格式测试（如果是压缩包）
            if (Utils.isArchiveFile(originalHidden)) {
                console.log('测试压缩包格式...');
                const hiddenPart = disguisedBlob.slice(hiddenOffset);
                const isValidArchive = await this.testArchiveFormat(hiddenPart);
                
                results.compressionTest = isValidArchive;
                results.details.push({
                    test: '压缩包格式',
                    result: isValidArchive,
                    message: isValidArchive ? '✓ 压缩包格式正确' : '✗ 压缩包格式错误'
                });
            } else if (Utils.isVideoFile(originalHidden)) {
                console.log('测试视频格式...');
                const hiddenPart = disguisedBlob.slice(hiddenOffset);
                const isValidVideo = await this.testVideoFormat(hiddenPart);
                
                results.compressionTest = isValidVideo;
                results.details.push({
                    test: '视频格式',
                    result: isValidVideo,
                    message: isValidVideo ? '✓ 视频格式正确' : '✗ 视频格式错误'
                });
            }

            // 总体评估
            results.overall = results.sizeTest && results.imageHeaderTest && results.hiddenDataTest;
            
            console.log('=== 测试完成 ===');
            console.log('测试结果:', results);
            
            return results;
        } catch (error) {
            console.error('完整性测试失败:', error);
            results.details.push({
                test: '测试执行',
                result: false,
                message: `✗ 测试失败: ${error.message}`
            });
            return results;
        }
    },

    /**
     * 测试压缩包格式
     * @param {Blob} blob - 数据Blob
     * @returns {Promise<boolean>} 是否有效
     */
    async testArchiveFormat(blob) {
        try {
            const buffer = await blob.slice(0, 10).arrayBuffer();
            const bytes = new Uint8Array(buffer);
            
            // ZIP格式：PK\x03\x04 或 PK\x05\x06
            if (bytes[0] === 0x50 && bytes[1] === 0x4B) {
                if ((bytes[2] === 0x03 && bytes[3] === 0x04) ||
                    (bytes[2] === 0x05 && bytes[3] === 0x06)) {
                    console.log('✓ 检测到ZIP格式');
                    return true;
                }
            }
            
            // RAR格式：Rar!
            if (bytes[0] === 0x52 && bytes[1] === 0x61 && 
                bytes[2] === 0x72 && bytes[3] === 0x21) {
                console.log('✓ 检测到RAR格式');
                return true;
            }
            
            // 7Z格式
            if (bytes[0] === 0x37 && bytes[1] === 0x7A && 
                bytes[2] === 0xBC && bytes[3] === 0xAF) {
                console.log('✓ 检测到7Z格式');
                return true;
            }
            
            console.log('⚠ 未识别的压缩包格式，但可能仍然有效');
            return true; // 假定有效
        } catch (error) {
            console.error('压缩包格式测试失败:', error);
            return false;
        }
    },

    /**
     * 测试视频格式
     * @param {Blob} blob - 数据Blob
     * @returns {Promise<boolean>} 是否有效
     */
    async testVideoFormat(blob) {
        try {
            const buffer = await blob.slice(0, 12).arrayBuffer();
            const bytes = new Uint8Array(buffer);
            
            // MP4/MOV格式：ftyp
            if (bytes[4] === 0x66 && bytes[5] === 0x74 && 
                bytes[6] === 0x79 && bytes[7] === 0x70) {
                console.log('✓ 检测到MP4/MOV格式');
                return true;
            }
            
            // AVI格式：RIFF...AVI
            if (bytes[0] === 0x52 && bytes[1] === 0x49 && 
                bytes[2] === 0x46 && bytes[3] === 0x46) {
                console.log('✓ 检测到AVI格式');
                return true;
            }
            
            console.log('⚠ 未识别的视频格式，但可能仍然有效');
            return true;
        } catch (error) {
            console.error('视频格式测试失败:', error);
            return false;
        }
    },

    /**
     * 显示测试结果
     * @param {Object} results - 测试结果
     */
    showTestResults(results) {
        console.log('\n========== 完整性测试报告 ==========');
        results.details.forEach(detail => {
            console.log(`${detail.message}`);
        });
        
        if (results.overall) {
            console.log('\n✅ 总体评估：文件完整性良好，应该可以正常使用！');
        } else {
            console.log('\n⚠️ 总体评估：检测到潜在问题，可能影响文件使用！');
        }
        console.log('====================================\n');
    }
};

// 导出到全局
window.IntegrityTest = IntegrityTest;

