/**
 * 批量处理模块
 * 处理批量文件伪装
 */

const BatchProcessor = {
    // 存储文件
    imageFiles: [],
    hiddenFiles: [],
    results: [],

    /**
     * 添加图片文件
     * @param {Array<File>} files - 文件数组
     */
    addImageFiles(files) {
        this.imageFiles.push(...files);
        this.updateFileList();
    },

    /**
     * 添加要隐藏的文件
     * @param {Array<File>} files - 文件数组
     */
    addHiddenFiles(files) {
        this.hiddenFiles.push(...files);
        this.updateFileList();
    },

    /**
     * 清空文件列表
     */
    clearFiles() {
        this.imageFiles = [];
        this.hiddenFiles = [];
        this.results = [];
        this.updateFileList();
        UI.hideBatchResult();
    },

    /**
     * 更新文件列表显示
     */
    updateFileList() {
        const listContainer = document.getElementById('batchFileList');
        const pairsContainer = document.getElementById('filePairs');
        const processBtn = document.getElementById('batchProcessBtn');
        
        if (!listContainer || !pairsContainer) return;
        
        // 确定配对数量
        const pairCount = Math.min(this.imageFiles.length, this.hiddenFiles.length);
        
        if (pairCount === 0) {
            listContainer.style.display = 'none';
            if (processBtn) processBtn.disabled = true;
            return;
        }
        
        listContainer.style.display = 'block';
        if (processBtn) processBtn.disabled = false;
        
        // 清空现有列表
        pairsContainer.innerHTML = '';
        
        // 创建文件对列表
        for (let i = 0; i < pairCount; i++) {
            const pairItem = this.createPairItem(
                this.imageFiles[i],
                this.hiddenFiles[i],
                i
            );
            pairsContainer.appendChild(pairItem);
        }
        
        // 显示未配对的文件提示
        if (this.imageFiles.length !== this.hiddenFiles.length) {
            const warning = document.createElement('div');
            warning.className = 'batch-warning';
            warning.style.cssText = 'padding: 1rem; background: rgba(245, 158, 11, 0.1); border-radius: 0.5rem; margin-top: 1rem; color: #d97706; text-align: center;';
            warning.innerHTML = `
                <img src="assets/icons/warning.png" alt="警告" style="width: 20px; height: 20px; vertical-align: middle; margin-right: 0.5rem;">
                图片数量: ${this.imageFiles.length}，文件数量: ${this.hiddenFiles.length}。
                将处理 ${pairCount} 对文件。
            `;
            pairsContainer.appendChild(warning);
        }
    },

    /**
     * 创建文件对项目
     * @param {File} imageFile - 图片文件
     * @param {File} hiddenFile - 隐藏文件
     * @param {number} index - 索引
     * @returns {HTMLElement} 文件对元素
     */
    createPairItem(imageFile, hiddenFile, index) {
        const item = document.createElement('div');
        item.className = 'file-pair-item';
        item.dataset.index = index;
        
        const imageExt = Utils.getFileExtension(imageFile.name);
        const outputName = `${Utils.getFileNameWithoutExtension(imageFile.name)}_disguised${imageExt}`;
        
        item.innerHTML = `
            <img src="assets/icons/pair.png" alt="配对" class="file-pair-icon">
            <div class="file-pair-info">
                <div class="file-pair-name">${outputName}</div>
                <div class="file-pair-detail">
                    图片: ${imageFile.name} (${Utils.formatFileSize(imageFile.size)}) + 
                    文件: ${hiddenFile.name} (${Utils.formatFileSize(hiddenFile.size)})
                </div>
            </div>
            <div class="file-pair-status pending">等待处理</div>
        `;
        
        return item;
    },

    /**
     * 更新文件对状态
     * @param {number} index - 索引
     * @param {string} status - 状态 (pending, processing, completed, error)
     * @param {string} message - 消息
     */
    updatePairStatus(index, status, message = '') {
        const item = document.querySelector(`.file-pair-item[data-index="${index}"]`);
        if (!item) return;
        
        const statusEl = item.querySelector('.file-pair-status');
        if (!statusEl) return;
        
        // 移除所有状态类
        statusEl.className = 'file-pair-status';
        item.className = 'file-pair-item';
        
        // 添加新状态
        statusEl.classList.add(status);
        if (status !== 'pending') {
            item.classList.add(status);
        }
        
        // 更新文本
        const statusText = {
            pending: '等待处理',
            processing: '处理中...',
            completed: '✓ 完成',
            error: '✗ 失败'
        };
        
        statusEl.textContent = message || statusText[status] || status;
    },

    /**
     * 批量处理文件
     * @returns {Promise<Array>} 处理结果
     */
    async processBatch() {
        this.results = [];
        
        const totalPairs = Math.min(this.imageFiles.length, this.hiddenFiles.length);
        
        // 显示进度
        UI.showProgress('batchProgress');
        
        for (let i = 0; i < totalPairs; i++) {
            try {
                // 更新状态为处理中
                this.updatePairStatus(i, 'processing');
                
                // 更新总进度
                const percentage = ((i) / totalPairs) * 100;
                UI.updateProgress('batchProgress', percentage, `处理中 ${i + 1}/${totalPairs}`);
                
                // 执行伪装
                const disguisedBlob = await FileHandler.disguiseFile(
                    this.imageFiles[i],
                    this.hiddenFiles[i]
                );
                
                // 生成文件名
                const imageExt = Utils.getFileExtension(this.imageFiles[i].name);
                const imageBaseName = Utils.getFileNameWithoutExtension(this.imageFiles[i].name);
                const outputFilename = `${imageBaseName}_disguised${imageExt}`;
                
                // 保存结果
                this.results.push({
                    blob: disguisedBlob,
                    filename: outputFilename,
                    originalImage: this.imageFiles[i].name,
                    originalFile: this.hiddenFiles[i].name,
                    size: disguisedBlob.size,
                    success: true
                });
                
                // 更新状态为完成
                this.updatePairStatus(i, 'completed');
                
                // 添加小延迟
                await Utils.delay(10);
                
            } catch (error) {
                console.error(`处理失败 (${i + 1}/${totalPairs}):`, error);
                
                this.results.push({
                    blob: null,
                    filename: null,
                    originalImage: this.imageFiles[i].name,
                    originalFile: this.hiddenFiles[i].name,
                    error: error.message,
                    success: false
                });
                
                // 更新状态为失败
                this.updatePairStatus(i, 'error', error.message);
            }
        }
        
        // 完成进度
        UI.updateProgress('batchProgress', 100, `完成 ${totalPairs}/${totalPairs}`);
        
        // 延迟后隐藏进度条
        await Utils.delay(500);
        UI.hideProgress('batchProgress');
        
        return this.results;
    },

    /**
     * 下载所有结果文件
     */
    async downloadAllResults() {
        if (this.results.length === 0) {
            UI.showToast('没有可下载的文件', 'warning');
            return;
        }
        
        const successResults = this.results.filter(r => r.success);
        
        if (successResults.length === 0) {
            UI.showToast('所有文件处理失败', 'error');
            return;
        }
        
        UI.showToast(`开始下载 ${successResults.length} 个文件...`, 'info');
        
        // 逐个下载
        for (let i = 0; i < successResults.length; i++) {
            const result = successResults[i];
            Utils.downloadFile(result.blob, result.filename);
            
            // 添加延迟，避免浏览器阻止多个下载
            if (i < successResults.length - 1) {
                await Utils.delay(300);
            }
        }
        
        UI.showToast('所有文件下载完成！', 'success');
    },

    /**
     * 获取统计信息
     * @returns {Object} 统计信息
     */
    getStatistics() {
        const total = this.results.length;
        const success = this.results.filter(r => r.success).length;
        const failed = total - success;
        
        const totalSize = this.results
            .filter(r => r.success)
            .reduce((sum, r) => sum + r.size, 0);
        
        return {
            total,
            success,
            failed,
            totalSize,
            formattedSize: Utils.formatFileSize(totalSize)
        };
    }
};

// 导出到全局
window.BatchProcessor = BatchProcessor;

