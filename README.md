# 文件伪装工具 - File Disguiser

一个强大的客户端文件伪装工具，可以将压缩包和视频文件隐藏在图片中，所有操作在本地完成，保护您的隐私安全。

## 主要特性

✨ **文件伪装** - 将任意文件隐藏在图片中，图片可正常查看  
🔒 **隐私安全** - 所有操作在浏览器本地完成，不上传任何数据  
📦 **批量处理** - 支持一次处理多个文件  
🎯 **完美还原** - 修改扩展名后可完整恢复原文件  
💾 **无大小限制** - 支持任意大小的文件处理  
🌐 **跨平台** - 纯HTML/CSS/JavaScript实现，任何现代浏览器都可使用  

## 快速开始

### 1. 生成图片资源

首先运行Python脚本生成所需的图标资源：

```bash
python generate_assets.py
```

需要安装Pillow库：
```bash
pip install Pillow
```

### 2. 打开网站

直接用浏览器打开 `index.html` 文件即可使用。

### 3. 开始伪装

1. 选择一张用于伪装的图片文件
2. 选择要隐藏的压缩包或视频文件
3. 点击"开始伪装"按钮
4. 下载生成的伪装图片

### 4. 恢复文件

将伪装图片的扩展名改为原文件格式即可：

- 压缩包：`.jpg` → `.zip` 或 `.rar` 等
- 视频：`.jpg` → `.mp4` 或 `.avi` 等

## 技术原理

文件伪装工具利用图片文件格式的容错特性，将隐藏文件的完整二进制数据追加到图片文件末尾。大多数图片查看器会忽略文件末尾的额外数据，因此伪装后的图片可以正常显示。而压缩包和视频文件的格式规范会寻找特定的文件头标识，修改扩展名后能够正常识别和使用。

## 支持的格式

### 图片格式（用于伪装）
- JPG / JPEG
- PNG
- BMP
- GIF
- WebP

### 压缩包格式
- ZIP
- RAR
- 7Z
- TAR
- GZ
- 以及所有其他压缩格式

### 视频格式
- MP4
- AVI
- MKV
- MOV
- FLV
- 以及所有其他视频格式

### 其他文件
实际上支持任意格式的文件！

## 项目结构

```
file-disguiser/
├── index.html              # 主页面
├── generate_assets.py      # 图片资源生成脚本
├── css/                    # 样式文件
│   ├── main.css           # 主样式和全局设置
│   ├── layout.css         # 布局样式
│   ├── components.css     # 组件样式
│   ├── animations.css     # 动画效果
│   └── responsive.css     # 响应式设计
├── js/                     # JavaScript模块
│   ├── utils.js           # 工具函数
│   ├── validation.js      # 验证模块
│   ├── fileHandler.js     # 文件处理核心
│   ├── ui.js              # UI交互
│   ├── batchProcessor.js  # 批量处理
│   └── core.js            # 核心控制
├── assets/                 # 资源文件
│   └── icons/             # 图标（由Python脚本生成）
└── README.md              # 说明文档
```

## 使用示例

### 示例 1：隐藏压缩包

```
图片：vacation.jpg (2 MB)
压缩包：documents.zip (5 MB)
↓
生成：vacation_disguised.jpg (7 MB)
↓
恢复：将 vacation_disguised.jpg 重命名为 vacation_disguised.zip 即可解压
```

### 示例 2：隐藏视频

```
图片：cover.jpg (1 MB)
视频：movie.mp4 (100 MB)
↓
生成：cover_disguised.jpg (101 MB)
↓
恢复：将 cover_disguised.jpg 重命名为 cover_disguised.mp4 即可播放
```

## 重要提示

⚠️ **注意事项：**

1. 伪装后的图片可以正常查看，但文件大小会增加
2. 修改扩展名后可完整恢复原文件，压缩包可正常解压
3. 建议使用JPG格式图片作为伪装载体（兼容性最好）
4. 需要记住原始文件的扩展名才能正确恢复
5. 某些社交平台会压缩图片，可能导致隐藏数据丢失
6. 建议通过网盘、邮件等方式传输伪装图片

✅ **优势：**

- 所有操作在本地完成，保护隐私
- 无文件大小限制
- 支持所有格式的压缩包和视频
- 伪装图片可正常查看
- 恢复后的文件完全可用

## 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

需要支持以下Web API：
- FileReader
- Blob
- ArrayBuffer
- Uint8Array

## 开发

本项目采用原生HTML/CSS/JavaScript开发，无需任何框架或构建工具。

### 模块说明

- **utils.js** - 提供文件大小格式化、文件类型检测等工具函数
- **validation.js** - 处理文件验证和检查
- **fileHandler.js** - 核心文件伪装逻辑，处理二进制数据合并
- **ui.js** - 用户界面交互，Toast通知、进度条等
- **batchProcessor.js** - 批量文件处理
- **core.js** - 应用初始化和事件绑定

### CSS架构

- **main.css** - CSS变量、全局样式、字体设置
- **layout.css** - 页面布局、网格系统、容器
- **components.css** - 按钮、输入框、卡片等组件
- **animations.css** - 动画效果、过渡
- **responsive.css** - 响应式设计、媒体查询

## 许可证

MIT License - 自由使用、修改和分发

## 贡献

欢迎提交Issue和Pull Request！

---

**注意：** 请合法使用本工具，仅用于个人文件管理和学习交流目的。

