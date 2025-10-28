/**
 * 核心控制模块
 * 整合所有功能并初始化应用
 */

// 应用状态
const AppState = {
    imageFile: null,
    hiddenFile: null,
    disguisedBlob: null,
    outputFilename: ''
};

/**
 * 初始化应用
 */
function initApp() {
    console.log('文件伪装工具初始化...');
    
    // 检查浏览器兼容性
    const compatibility = Validation.checkBrowserCompatibility();
    if (!compatibility.supported) {
        UI.showToast('您的浏览器不支持某些必需功能，请使用现代浏览器', 'error');
        console.error('浏览器兼容性检查失败:', compatibility);
    }
    
    // 初始化事件监听
    initEventListeners();
    
    // 初始化拖拽上传
    initDragAndDrop();
    
    console.log('应用初始化完成！');
}

/**
 * 初始化事件监听器
 */
function initEventListeners() {
    // 标签页切换
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            UI.switchTab(tab);
        });
    });
    
    // 单文件伪装相关事件
    initSingleFileEvents();
    
    // 批量处理相关事件
    initBatchEvents();
}

/**
 * 初始化单文件处理事件
 */
function initSingleFileEvents() {
    // 图片文件选择
    const imageInput = document.getElementById('imageInput');
    if (imageInput) {
        imageInput.addEventListener('change', handleImageSelect);
    }
    
    // 隐藏文件选择
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
        fileInput.addEventListener('change', handleHiddenFileSelect);
    }
    
    // 移除图片按钮
    const removeImageBtn = document.getElementById('removeImage');
    if (removeImageBtn) {
        removeImageBtn.addEventListener('click', removeImage);
    }
    
    // 移除文件按钮
    const removeFileBtn = document.getElementById('removeFile');
    if (removeFileBtn) {
        removeFileBtn.addEventListener('click', removeHiddenFile);
    }
    
    // 伪装按钮
    const disguiseBtn = document.getElementById('disguiseBtn');
    if (disguiseBtn) {
        disguiseBtn.addEventListener('click', handleDisguise);
    }
    
    // 重置按钮
    const resetBtn = document.getElementById('resetBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', resetAll);
    }
    
    // 下载按钮
    const downloadBtn = document.getElementById('downloadBtn');
    if (downloadBtn) {
        downloadBtn.addEventListener('click', handleDownload);
    }
}

/**
 * 初始化批量处理事件
 */
function initBatchEvents() {
    // 批量图片选择
    const batchImageInput = document.getElementById('batchImageInput');
    if (batchImageInput) {
        batchImageInput.addEventListener('change', handleBatchImageSelect);
    }
    
    // 批量文件选择
    const batchFileInput = document.getElementById('batchFileInput');
    if (batchFileInput) {
        batchFileInput.addEventListener('change', handleBatchFileSelect);
    }
    
    // 批量处理按钮
    const batchProcessBtn = document.getElementById('batchProcessBtn');
    if (batchProcessBtn) {
        batchProcessBtn.addEventListener('click', handleBatchProcess);
    }
    
    // 批量重置按钮
    const batchResetBtn = document.getElementById('batchResetBtn');
    if (batchResetBtn) {
        batchResetBtn.addEventListener('click', handleBatchReset);
    }
    
    // 批量下载按钮
    const downloadAllBtn = document.getElementById('downloadAllBtn');
    if (downloadAllBtn) {
        downloadAllBtn.addEventListener('click', handleBatchDownload);
    }
}

/**
 * 初始化拖拽上传
 */
function initDragAndDrop() {
    // 单文件拖拽
    UI.initDragUpload('imageUploadArea', (file) => {
        const imageInput = document.getElementById('imageInput');
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        imageInput.files = dataTransfer.files;
        handleImageSelect({ target: imageInput });
    });
    
    UI.initDragUpload('fileUploadArea', (file) => {
        const fileInput = document.getElementById('fileInput');
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInput.files = dataTransfer.files;
        handleHiddenFileSelect({ target: fileInput });
    });
    
    // 批量拖拽
    UI.initBatchDragUpload('batchImageArea', (files) => {
        const batchImageInput = document.getElementById('batchImageInput');
        const dataTransfer = new DataTransfer();
        files.forEach(file => dataTransfer.items.add(file));
        batchImageInput.files = dataTransfer.files;
        handleBatchImageSelect({ target: batchImageInput });
    });
    
    UI.initBatchDragUpload('batchFileArea', (files) => {
        const batchFileInput = document.getElementById('batchFileInput');
        const dataTransfer = new DataTransfer();
        files.forEach(file => dataTransfer.items.add(file));
        batchFileInput.files = dataTransfer.files;
        handleBatchFileSelect({ target: batchFileInput });
    });
}

// ============ 单文件处理函数 ============

/**
 * 处理图片选择
 */
async function handleImageSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // 验证文件
    const validation = Validation.validateImageFile(file);
    if (!validation.valid) {
        UI.showToast(validation.error, 'error');
        e.target.value = '';
        return;
    }
    
    // 保存文件
    AppState.imageFile = file;
    
    // 显示预览
    await UI.showFilePreview(file, 'imagePreview', true);
    
    // 更新伪装按钮状态
    updateDisguiseButton();
    
    UI.showToast('图片已选择', 'success');
}

/**
 * 处理隐藏文件选择
 */
async function handleHiddenFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    // 验证文件
    const validation = Validation.validateHiddenFile(file);
    if (!validation.valid) {
        UI.showToast(validation.error, 'error');
        e.target.value = '';
        return;
    }
    
    // 保存文件
    AppState.hiddenFile = file;
    
    // 显示预览
    await UI.showFilePreview(file, 'filePreview', false);
    
    // 更新伪装按钮状态
    updateDisguiseButton();
    
    UI.showToast(`已选择${Utils.getFileTypeDescription(file)}`, 'success');
}

/**
 * 移除图片
 */
function removeImage() {
    AppState.imageFile = null;
    const imageInput = document.getElementById('imageInput');
    if (imageInput) imageInput.value = '';
    UI.hideFilePreview('imagePreview');
    updateDisguiseButton();
    UI.hideResult();
}

/**
 * 移除隐藏文件
 */
function removeHiddenFile() {
    AppState.hiddenFile = null;
    const fileInput = document.getElementById('fileInput');
    if (fileInput) fileInput.value = '';
    UI.hideFilePreview('filePreview');
    updateDisguiseButton();
    UI.hideResult();
}

/**
 * 更新伪装按钮状态
 */
function updateDisguiseButton() {
    const canDisguise = AppState.imageFile && AppState.hiddenFile;
    UI.setButtonEnabled('disguiseBtn', canDisguise);
}

/**
 * 处理文件伪装
 */
async function handleDisguise() {
    if (!AppState.imageFile || !AppState.hiddenFile) {
        UI.showToast('请选择图片和要隐藏的文件', 'warning');
        return;
    }
    
    try {
        console.log('=== 开始伪装处理 ===');
        console.log('图片:', AppState.imageFile.name, Utils.formatFileSize(AppState.imageFile.size));
        console.log('文件:', AppState.hiddenFile.name, Utils.formatFileSize(AppState.hiddenFile.size));
        
        // 禁用按钮
        UI.setButtonEnabled('disguiseBtn', false);
        UI.setButtonEnabled('resetBtn', false);
        
        // 显示进度
        UI.showProgress('progressContainer');
        UI.updateProgress('progressContainer', 10, '准备处理文件...');
        
        await Utils.delay(100);
        
        UI.updateProgress('progressContainer', 20, '初始化...');
        await Utils.delay(100);
        
        // 执行伪装（带进度回调）
        const disguisedBlob = await FileHandler.disguiseFile(
            AppState.imageFile,
            AppState.hiddenFile,
            {
                progressCallback: (percentage, message) => {
                    // 将进度映射到20-90%区间
                    const mappedPercentage = 20 + (percentage * 0.7);
                    UI.updateProgress('progressContainer', mappedPercentage, message || '处理中...');
                }
            }
        );
        
        console.log('✓ 伪装完成，生成的文件大小:', Utils.formatFileSize(disguisedBlob.size));
        
        // 运行完整性测试
        console.log('开始完整性测试...');
        UI.updateProgress('progressContainer', 93, '验证文件完整性...');
        
        try {
            const testResults = await IntegrityTest.testDisguisedFile(
                disguisedBlob, 
                AppState.imageFile, 
                AppState.hiddenFile
            );
            
            IntegrityTest.showTestResults(testResults);
            
            if (!testResults.overall) {
                console.warn('⚠️ 完整性测试未全部通过，但文件已生成');
                UI.showToast('⚠️ 文件生成成功，但检测到潜在问题', 'warning');
            }
        } catch (error) {
            console.error('完整性测试失败:', error);
            // 测试失败不影响文件生成
        }
        
        UI.updateProgress('progressContainer', 98, '准备下载...');
        await Utils.delay(100);
        
        // 生成输出文件名
        const outputFilenameInput = document.getElementById('outputFileName');
        let outputFilename = outputFilenameInput ? outputFilenameInput.value.trim() : '';
        
        if (!outputFilename) {
            const imageExt = Utils.getFileExtension(AppState.imageFile.name);
            const imageBaseName = Utils.getFileNameWithoutExtension(AppState.imageFile.name);
            outputFilename = `${imageBaseName}_disguised${imageExt}`;
        } else {
            // 确保输出文件名有正确的扩展名
            const imageExt = Utils.getFileExtension(AppState.imageFile.name);
            if (!outputFilename.endsWith(imageExt)) {
                outputFilename += imageExt;
            }
        }
        
        // 保存结果
        AppState.disguisedBlob = disguisedBlob;
        AppState.outputFilename = outputFilename;
        
        UI.updateProgress('progressContainer', 100, '完成！');
        await Utils.delay(300);
        
        // 隐藏进度，显示结果
        UI.hideProgress('progressContainer');
        UI.showResult({
            filename: outputFilename,
            size: disguisedBlob.size
        });
        
        UI.showToast('文件伪装成功！', 'success');
        
    } catch (error) {
        console.error('伪装失败:', error);
        UI.hideProgress('progressContainer');
        UI.showToast(`伪装失败: ${error.message}`, 'error');
    } finally {
        UI.setButtonEnabled('disguiseBtn', true);
        UI.setButtonEnabled('resetBtn', true);
    }
}

/**
 * 下载伪装文件
 */
function handleDownload() {
    if (!AppState.disguisedBlob || !AppState.outputFilename) {
        UI.showToast('没有可下载的文件', 'warning');
        return;
    }
    
    Utils.downloadFile(AppState.disguisedBlob, AppState.outputFilename);
    UI.showToast('文件下载开始...', 'success');
}

/**
 * 重置所有
 */
function resetAll() {
    // 重置状态
    AppState.imageFile = null;
    AppState.hiddenFile = null;
    AppState.disguisedBlob = null;
    AppState.outputFilename = '';
    
    // 清空输入
    const imageInput = document.getElementById('imageInput');
    const fileInput = document.getElementById('fileInput');
    const outputFilenameInput = document.getElementById('outputFileName');
    
    if (imageInput) imageInput.value = '';
    if (fileInput) fileInput.value = '';
    if (outputFilenameInput) outputFilenameInput.value = '';
    
    // 隐藏预览
    UI.hideFilePreview('imagePreview');
    UI.hideFilePreview('filePreview');
    
    // 隐藏结果
    UI.hideResult();
    UI.hideProgress('progressContainer');
    
    // 更新按钮
    updateDisguiseButton();
    
    UI.showToast('已重置', 'info');
}

// ============ 批量处理函数 ============

/**
 * 处理批量图片选择
 */
function handleBatchImageSelect(e) {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    // 验证所有图片
    for (const file of files) {
        const validation = Validation.validateImageFile(file);
        if (!validation.valid) {
            UI.showToast(`图片 ${file.name}: ${validation.error}`, 'error');
            return;
        }
    }
    
    BatchProcessor.addImageFiles(files);
    UI.showToast(`已添加 ${files.length} 张图片`, 'success');
}

/**
 * 处理批量文件选择
 */
function handleBatchFileSelect(e) {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    // 验证所有文件
    for (const file of files) {
        const validation = Validation.validateHiddenFile(file);
        if (!validation.valid) {
            UI.showToast(`文件 ${file.name}: ${validation.error}`, 'error');
            return;
        }
    }
    
    BatchProcessor.addHiddenFiles(files);
    UI.showToast(`已添加 ${files.length} 个文件`, 'success');
}

/**
 * 处理批量伪装
 */
async function handleBatchProcess() {
    try {
        UI.setButtonEnabled('batchProcessBtn', false);
        UI.setButtonEnabled('batchResetBtn', false);
        
        const results = await BatchProcessor.processBatch();
        
        UI.showBatchResult(results);
        
        const stats = BatchProcessor.getStatistics();
        UI.showToast(`成功处理 ${stats.success}/${stats.total} 个文件`, 'success');
        
    } catch (error) {
        console.error('批量处理失败:', error);
        UI.showToast(`批量处理失败: ${error.message}`, 'error');
    } finally {
        UI.setButtonEnabled('batchProcessBtn', true);
        UI.setButtonEnabled('batchResetBtn', true);
    }
}

/**
 * 批量重置
 */
function handleBatchReset() {
    const batchImageInput = document.getElementById('batchImageInput');
    const batchFileInput = document.getElementById('batchFileInput');
    
    if (batchImageInput) batchImageInput.value = '';
    if (batchFileInput) batchFileInput.value = '';
    
    BatchProcessor.clearFiles();
    UI.showToast('批量列表已清空', 'info');
}

/**
 * 批量下载
 */
async function handleBatchDownload() {
    await BatchProcessor.downloadAllResults();
}

// 页面加载完成后初始化
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

