#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
图片资源生成脚本
使用PIL/Pillow库生成网站所需的所有图标和图片资源
"""

from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
import math

# 输出目录
ASSETS_DIR = 'assets/icons'

# 确保目录存在
os.makedirs(ASSETS_DIR, exist_ok=True)

def create_gradient_background(width, height, color1, color2, direction='diagonal'):
    """创建渐变背景"""
    image = Image.new('RGB', (width, height))
    draw = ImageDraw.Draw(image)
    
    if direction == 'diagonal':
        for y in range(height):
            for x in range(width):
                # 计算对角线渐变
                ratio = (x + y) / (width + height)
                r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
                g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
                b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
                draw.point((x, y), fill=(r, g, b))
    elif direction == 'vertical':
        for y in range(height):
            ratio = y / height
            r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
            g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
            b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
            draw.rectangle([(0, y), (width, y+1)], fill=(r, g, b))
    elif direction == 'horizontal':
        for x in range(width):
            ratio = x / width
            r = int(color1[0] * (1 - ratio) + color2[0] * ratio)
            g = int(color1[1] * (1 - ratio) + color2[1] * ratio)
            b = int(color1[2] * (1 - ratio) + color2[2] * ratio)
            draw.rectangle([(x, 0), (x+1, height)], fill=(r, g, b))
    
    return image

def create_logo(size=256):
    """创建Logo图标 - 魔法棒样式"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制魔法棒
    center_x, center_y = size // 2, size // 2
    
    # 星星
    star_size = size // 3
    points = []
    for i in range(10):
        angle = (i * 36 - 90) * math.pi / 180
        if i % 2 == 0:
            radius = star_size
        else:
            radius = star_size // 2
        x = center_x + radius * math.cos(angle)
        y = center_y + radius * math.sin(angle)
        points.append((x, y))
    
    # 绘制星星（渐变效果）
    draw.polygon(points, fill=(99, 102, 241, 255), outline=(79, 70, 229, 255))
    
    # 添加光晕效果
    glow_img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow_img)
    glow_draw.ellipse([center_x - star_size - 10, center_y - star_size - 10,
                       center_x + star_size + 10, center_y + star_size + 10],
                      fill=(139, 92, 246, 100))
    glow_img = glow_img.filter(ImageFilter.GaussianBlur(radius=10))
    
    # 合并光晕
    img = Image.alpha_composite(glow_img, img)
    
    # 添加魔法棒手柄
    stick_width = size // 20
    stick_length = size // 2
    stick_x1 = center_x + star_size // 3
    stick_y1 = center_y + star_size // 3
    stick_x2 = stick_x1 + stick_length * 0.7
    stick_y2 = stick_y1 + stick_length * 0.7
    
    draw.line([(stick_x1, stick_y1), (stick_x2, stick_y2)], 
              fill=(107, 114, 128, 255), width=stick_width)
    
    # 添加闪光点
    sparkle_positions = [
        (center_x - star_size, center_y),
        (center_x + star_size, center_y),
        (center_x, center_y - star_size),
        (center_x, center_y + star_size)
    ]
    
    for sx, sy in sparkle_positions:
        sparkle_size = size // 30
        draw.line([(sx - sparkle_size, sy), (sx + sparkle_size, sy)], 
                 fill=(255, 255, 255, 200), width=3)
        draw.line([(sx, sy - sparkle_size), (sx, sy + sparkle_size)], 
                 fill=(255, 255, 255, 200), width=3)
    
    img.save(os.path.join(ASSETS_DIR, 'logo.png'))
    print('✓ Logo图标已生成')

def create_disguise_icon(size=256):
    """创建伪装图标 - 面具样式"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 面具轮廓
    mask_color = (99, 102, 241, 255)
    mask_outline = (79, 70, 229, 255)
    
    # 绘制面具主体
    draw.ellipse([size * 0.1, size * 0.2, size * 0.9, size * 0.8],
                fill=mask_color, outline=mask_outline, width=3)
    
    # 眼睛孔
    eye_size = size * 0.12
    left_eye_x = size * 0.3
    right_eye_x = size * 0.7
    eye_y = size * 0.45
    
    draw.ellipse([left_eye_x - eye_size, eye_y - eye_size,
                 left_eye_x + eye_size, eye_y + eye_size],
                fill=(255, 255, 255, 200), outline=mask_outline, width=2)
    
    draw.ellipse([right_eye_x - eye_size, eye_y - eye_size,
                 right_eye_x + eye_size, eye_y + eye_size],
                fill=(255, 255, 255, 200), outline=mask_outline, width=2)
    
    # 装饰花纹
    for i in range(3):
        angle = 30 + i * 20
        x1 = size * 0.15 + i * size * 0.1
        y1 = size * 0.3
        draw.arc([x1, y1, x1 + size * 0.15, y1 + size * 0.1],
                start=0, end=180, fill=(139, 92, 246, 255), width=2)
    
    img.save(os.path.join(ASSETS_DIR, 'disguise.png'))
    print('✓ 伪装图标已生成')

def create_batch_icon(size=256):
    """创建批量处理图标 - 多层文件"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制三层文件
    colors = [(99, 102, 241, 255), (129, 140, 248, 255), (165, 180, 252, 255)]
    offsets = [(0, 0), (size * 0.15, size * 0.15), (size * 0.3, size * 0.3)]
    
    for i, (color, (offset_x, offset_y)) in enumerate(zip(colors, offsets)):
        # 文件矩形
        x1, y1 = size * 0.2 + offset_x, size * 0.15 + offset_y
        x2, y2 = size * 0.75 + offset_x, size * 0.7 + offset_y
        
        # 绘制文件主体
        draw.rectangle([x1, y1, x2, y2], fill=color, outline=(79, 70, 229, 255), width=2)
        
        # 文件折角
        corner_size = size * 0.1
        draw.polygon([
            (x2 - corner_size, y1),
            (x2, y1 + corner_size),
            (x2, y1)
        ], fill=(79, 70, 229, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'batch.png'))
    print('✓ 批量处理图标已生成')

def create_info_icon(size=256):
    """创建信息图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 圆形背景
    draw.ellipse([size * 0.1, size * 0.1, size * 0.9, size * 0.9],
                fill=(99, 102, 241, 255), outline=(79, 70, 229, 255), width=3)
    
    # i 字母
    # 点
    dot_size = size * 0.08
    dot_center_y = size * 0.35
    draw.ellipse([size * 0.5 - dot_size, dot_center_y - dot_size,
                 size * 0.5 + dot_size, dot_center_y + dot_size],
                fill=(255, 255, 255, 255))
    
    # 竖线
    line_width = int(size * 0.1)
    draw.rectangle([size * 0.5 - line_width / 2, size * 0.5,
                   size * 0.5 + line_width / 2, size * 0.8],
                  fill=(255, 255, 255, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'info.png'))
    print('✓ 信息图标已生成')

def create_image_upload_icon(size=256):
    """创建图片上传图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 图片框
    draw.rectangle([size * 0.15, size * 0.2, size * 0.85, size * 0.75],
                  fill=(255, 255, 255, 255), outline=(156, 163, 175, 255), width=3)
    
    # 山峰
    draw.polygon([
        (size * 0.2, size * 0.65),
        (size * 0.35, size * 0.45),
        (size * 0.5, size * 0.65)
    ], fill=(99, 102, 241, 255))
    
    draw.polygon([
        (size * 0.45, size * 0.65),
        (size * 0.65, size * 0.35),
        (size * 0.8, size * 0.65)
    ], fill=(139, 92, 246, 255))
    
    # 太阳
    sun_x, sun_y = size * 0.7, size * 0.35
    sun_radius = size * 0.08
    draw.ellipse([sun_x - sun_radius, sun_y - sun_radius,
                 sun_x + sun_radius, sun_y + sun_radius],
                fill=(251, 191, 36, 255))
    
    # 上传箭头
    arrow_y = size * 0.82
    draw.polygon([
        (size * 0.5, arrow_y),
        (size * 0.4, arrow_y + size * 0.08),
        (size * 0.6, arrow_y + size * 0.08)
    ], fill=(16, 185, 129, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'image-upload.png'))
    print('✓ 图片上传图标已生成')

def create_file_upload_icon(size=256):
    """创建文件上传图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 文件主体
    x1, y1 = size * 0.25, size * 0.15
    x2, y2 = size * 0.75, size * 0.7
    
    draw.rectangle([x1, y1, x2, y2], 
                  fill=(255, 255, 255, 255), outline=(156, 163, 175, 255), width=3)
    
    # 文件折角
    corner_size = size * 0.15
    draw.polygon([
        (x2 - corner_size, y1),
        (x2, y1 + corner_size),
        (x2 - corner_size, y1 + corner_size),
        (x2 - corner_size, y1)
    ], fill=(229, 231, 235, 255), outline=(156, 163, 175, 255), width=2)
    
    # 文件内容线条
    for i in range(3):
        line_y = y1 + size * 0.3 + i * size * 0.1
        draw.line([(x1 + size * 0.1, line_y), (x2 - size * 0.1, line_y)],
                 fill=(156, 163, 175, 255), width=2)
    
    # 上传箭头
    arrow_y = size * 0.82
    draw.polygon([
        (size * 0.5, arrow_y),
        (size * 0.4, arrow_y + size * 0.08),
        (size * 0.6, arrow_y + size * 0.08)
    ], fill=(16, 185, 129, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'file-upload.png'))
    print('✓ 文件上传图标已生成')

def create_folder_icon(size=256):
    """创建文件夹图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 文件夹背景
    folder_color = (251, 191, 36, 255)
    
    # 文件夹标签
    draw.polygon([
        (size * 0.2, size * 0.3),
        (size * 0.4, size * 0.3),
        (size * 0.45, size * 0.4),
        (size * 0.2, size * 0.4)
    ], fill=folder_color)
    
    # 文件夹主体
    draw.rectangle([size * 0.2, size * 0.4, size * 0.8, size * 0.75],
                  fill=folder_color, outline=(217, 119, 6, 255), width=2)
    
    img.save(os.path.join(ASSETS_DIR, 'folder.png'))
    print('✓ 文件夹图标已生成')

def create_magic_icon(size=256):
    """创建魔法图标 - 闪电样式"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 闪电
    lightning = [
        (size * 0.5, size * 0.1),
        (size * 0.35, size * 0.45),
        (size * 0.45, size * 0.45),
        (size * 0.3, size * 0.9),
        (size * 0.55, size * 0.5),
        (size * 0.45, size * 0.5),
        (size * 0.5, size * 0.1)
    ]
    
    draw.polygon(lightning, fill=(251, 191, 36, 255), outline=(217, 119, 6, 255), width=2)
    
    # 添加光芒
    for angle in range(0, 360, 45):
        rad = angle * math.pi / 180
        x1 = size * 0.5 + size * 0.3 * math.cos(rad)
        y1 = size * 0.5 + size * 0.3 * math.sin(rad)
        x2 = size * 0.5 + size * 0.4 * math.cos(rad)
        y2 = size * 0.5 + size * 0.4 * math.sin(rad)
        draw.line([(x1, y1), (x2, y2)], fill=(251, 191, 36, 200), width=2)
    
    img.save(os.path.join(ASSETS_DIR, 'magic.png'))
    print('✓ 魔法图标已生成')

def create_reset_icon(size=256):
    """创建重置图标 - 循环箭头"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制圆形箭头
    center = size * 0.5
    radius = size * 0.3
    
    # 圆弧
    draw.arc([center - radius, center - radius, center + radius, center + radius],
            start=45, end=315, fill=(107, 114, 128, 255), width=int(size * 0.08))
    
    # 箭头头部
    arrow_x = center + radius * 0.7
    arrow_y = center - radius * 0.7
    arrow_size = size * 0.12
    
    draw.polygon([
        (arrow_x, arrow_y),
        (arrow_x + arrow_size, arrow_y - arrow_size * 0.5),
        (arrow_x + arrow_size * 0.5, arrow_y + arrow_size)
    ], fill=(107, 114, 128, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'reset.png'))
    print('✓ 重置图标已生成')

def create_download_icon(size=256):
    """创建下载图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 下载箭头
    arrow_width = int(size * 0.1)
    draw.rectangle([size * 0.5 - arrow_width / 2, size * 0.2,
                   size * 0.5 + arrow_width / 2, size * 0.55],
                  fill=(16, 185, 129, 255))
    
    # 箭头头部
    draw.polygon([
        (size * 0.3, size * 0.55),
        (size * 0.5, size * 0.7),
        (size * 0.7, size * 0.55)
    ], fill=(16, 185, 129, 255))
    
    # 底部线条
    draw.line([(size * 0.25, size * 0.8), (size * 0.75, size * 0.8)],
             fill=(16, 185, 129, 255), width=int(size * 0.08))
    
    img.save(os.path.join(ASSETS_DIR, 'download.png'))
    print('✓ 下载图标已生成')

def create_success_icon(size=256):
    """创建成功图标 - 勾选标记"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 圆形背景
    draw.ellipse([size * 0.1, size * 0.1, size * 0.9, size * 0.9],
                fill=(16, 185, 129, 255), outline=(5, 150, 105, 255), width=3)
    
    # 勾选标记
    check_points = [
        (size * 0.3, size * 0.5),
        (size * 0.45, size * 0.65),
        (size * 0.7, size * 0.35)
    ]
    
    for i in range(len(check_points) - 1):
        draw.line([check_points[i], check_points[i + 1]],
                 fill=(255, 255, 255, 255), width=int(size * 0.1))
    
    img.save(os.path.join(ASSETS_DIR, 'success.png'))
    print('✓ 成功图标已生成')

def create_close_icon(size=256):
    """创建关闭图标 - X标记"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # X标记
    width = int(size * 0.08)
    draw.line([(size * 0.3, size * 0.3), (size * 0.7, size * 0.7)],
             fill=(239, 68, 68, 255), width=width)
    draw.line([(size * 0.7, size * 0.3), (size * 0.3, size * 0.7)],
             fill=(239, 68, 68, 255), width=width)
    
    img.save(os.path.join(ASSETS_DIR, 'close.png'))
    print('✓ 关闭图标已生成')

def create_file_icon(size=256):
    """创建通用文件图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 文件主体
    x1, y1 = size * 0.25, size * 0.15
    x2, y2 = size * 0.75, size * 0.85
    
    draw.rectangle([x1, y1, x2, y2],
                  fill=(255, 255, 255, 255), outline=(156, 163, 175, 255), width=3)
    
    # 文件折角
    corner_size = size * 0.15
    draw.polygon([
        (x2 - corner_size, y1),
        (x2, y1 + corner_size),
        (x2 - corner_size, y1 + corner_size),
        (x2 - corner_size, y1)
    ], fill=(229, 231, 235, 255), outline=(156, 163, 175, 255), width=2)
    
    # 文件内容线条
    for i in range(4):
        line_y = y1 + size * 0.3 + i * size * 0.12
        draw.line([(x1 + size * 0.1, line_y), (x2 - size * 0.1, line_y)],
                 fill=(156, 163, 175, 255), width=2)
    
    img.save(os.path.join(ASSETS_DIR, 'file.png'))
    print('✓ 文件图标已生成')

def create_video_icon(size=256):
    """创建视频文件图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 视频播放器背景
    draw.rectangle([size * 0.1, size * 0.2, size * 0.9, size * 0.8],
                  fill=(99, 102, 241, 255), outline=(79, 70, 229, 255), width=3)
    
    # 播放按钮（三角形）
    play_button = [
        (size * 0.4, size * 0.35),
        (size * 0.65, size * 0.5),
        (size * 0.4, size * 0.65)
    ]
    draw.polygon(play_button, fill=(255, 255, 255, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'video.png'))
    print('✓ 视频图标已生成')

def create_archive_icon(size=256):
    """创建压缩包图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 压缩包主体
    x1, y1 = size * 0.25, size * 0.15
    x2, y2 = size * 0.75, size * 0.85
    
    draw.rectangle([x1, y1, x2, y2],
                  fill=(251, 191, 36, 255), outline=(217, 119, 6, 255), width=3)
    
    # 拉链效果
    zipper_x = size * 0.5
    zipper_top = y1
    zipper_bottom = y2
    
    draw.line([(zipper_x, zipper_top), (zipper_x, zipper_bottom)],
             fill=(180, 83, 9, 255), width=4)
    
    # 拉链齿
    teeth_count = 8
    for i in range(teeth_count):
        teeth_y = zipper_top + (zipper_bottom - zipper_top) * i / teeth_count
        draw.rectangle([zipper_x - 6, teeth_y, zipper_x + 6, teeth_y + 8],
                      fill=(120, 53, 15, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'archive.png'))
    print('✓ 压缩包图标已生成')

def create_plus_icon(size=256):
    """创建加号图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    width = int(size * 0.12)
    
    # 水平线
    draw.rectangle([size * 0.2, size * 0.5 - width / 2,
                   size * 0.8, size * 0.5 + width / 2],
                  fill=(156, 163, 175, 255))
    
    # 垂直线
    draw.rectangle([size * 0.5 - width / 2, size * 0.2,
                   size * 0.5 + width / 2, size * 0.8],
                  fill=(156, 163, 175, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'plus.png'))
    print('✓ 加号图标已生成')

def create_images_icon(size=256):
    """创建多图片图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制三层图片
    offsets = [(0, 0), (size * 0.1, size * 0.1), (size * 0.2, size * 0.2)]
    colors = [(99, 102, 241, 255), (129, 140, 248, 255), (165, 180, 252, 255)]
    
    for i, ((offset_x, offset_y), color) in enumerate(zip(offsets, colors)):
        x1, y1 = size * 0.15 + offset_x, size * 0.15 + offset_y
        x2, y2 = size * 0.65 + offset_x, size * 0.65 + offset_y
        
        draw.rectangle([x1, y1, x2, y2], fill=color, outline=(79, 70, 229, 255), width=2)
        
        # 简单的山峰
        if i == 2:  # 只在最前面的图片上画
            draw.polygon([
                (x1 + size * 0.1, y2 - size * 0.1),
                (x1 + size * 0.25, y1 + size * 0.25),
                (x1 + size * 0.35, y2 - size * 0.1)
            ], fill=(255, 255, 255, 200))
    
    img.save(os.path.join(ASSETS_DIR, 'images.png'))
    print('✓ 多图片图标已生成')

def create_files_icon(size=256):
    """创建多文件图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制三层文件
    offsets = [(0, 0), (size * 0.1, size * 0.1), (size * 0.2, size * 0.2)]
    
    for offset_x, offset_y in offsets:
        x1, y1 = size * 0.15 + offset_x, size * 0.15 + offset_y
        x2, y2 = size * 0.55 + offset_x, size * 0.65 + offset_y
        
        draw.rectangle([x1, y1, x2, y2],
                      fill=(255, 255, 255, 255), outline=(156, 163, 175, 255), width=2)
        
        # 折角
        corner_size = size * 0.08
        draw.polygon([
            (x2 - corner_size, y1),
            (x2, y1 + corner_size),
            (x2 - corner_size, y1 + corner_size),
            (x2 - corner_size, y1)
        ], fill=(229, 231, 235, 255), outline=(156, 163, 175, 255), width=1)
    
    img.save(os.path.join(ASSETS_DIR, 'files.png'))
    print('✓ 多文件图标已生成')

def create_question_icon(size=256):
    """创建问号图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 圆形背景
    draw.ellipse([size * 0.1, size * 0.1, size * 0.9, size * 0.9],
                fill=(99, 102, 241, 255), outline=(79, 70, 229, 255), width=3)
    
    # 问号（简化版本）
    # 上半圆弧
    draw.arc([size * 0.35, size * 0.25, size * 0.65, size * 0.55],
            start=180, end=360, fill=(255, 255, 255, 255), width=int(size * 0.08))
    
    # 垂直线
    draw.line([(size * 0.5, size * 0.5), (size * 0.5, size * 0.62)],
             fill=(255, 255, 255, 255), width=int(size * 0.08))
    
    # 点
    dot_size = size * 0.06
    draw.ellipse([size * 0.5 - dot_size, size * 0.7,
                 size * 0.5 + dot_size, size * 0.7 + dot_size * 2],
                fill=(255, 255, 255, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'question.png'))
    print('✓ 问号图标已生成')

def create_steps_icon(size=256):
    """创建步骤图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 三个编号圆圈
    positions = [(size * 0.3, size * 0.25), (size * 0.5, size * 0.5), (size * 0.7, size * 0.75)]
    radius = size * 0.12
    
    for i, (x, y) in enumerate(positions):
        # 圆圈
        draw.ellipse([x - radius, y - radius, x + radius, y + radius],
                    fill=(99, 102, 241, 255), outline=(79, 70, 229, 255), width=2)
        
        # 连接线（除了最后一个）
        if i < len(positions) - 1:
            next_x, next_y = positions[i + 1]
            draw.line([(x, y), (next_x, next_y)],
                     fill=(156, 163, 175, 255), width=3)
    
    img.save(os.path.join(ASSETS_DIR, 'steps.png'))
    print('✓ 步骤图标已生成')

def create_support_icon(size=256):
    """创建支持图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 勾选标记列表
    check_positions = [
        (size * 0.3, size * 0.3),
        (size * 0.3, size * 0.5),
        (size * 0.3, size * 0.7)
    ]
    
    for x, y in check_positions:
        # 勾选框
        box_size = size * 0.12
        draw.rectangle([x - box_size / 2, y - box_size / 2,
                       x + box_size / 2, y + box_size / 2],
                      fill=(255, 255, 255, 255), outline=(99, 102, 241, 255), width=2)
        
        # 勾选标记
        check_size = box_size * 0.6
        draw.line([(x - check_size / 3, y), (x - check_size / 6, y + check_size / 3)],
                 fill=(16, 185, 129, 255), width=3)
        draw.line([(x - check_size / 6, y + check_size / 3), (x + check_size / 2, y - check_size / 3)],
                 fill=(16, 185, 129, 255), width=3)
        
        # 文字线条
        for i in range(2):
            line_y = y - box_size / 4 + i * box_size / 2
            draw.line([(x + box_size, line_y), (x + size * 0.4, line_y)],
                     fill=(156, 163, 175, 255), width=2)
    
    img.save(os.path.join(ASSETS_DIR, 'support.png'))
    print('✓ 支持图标已生成')

def create_tips_icon(size=256):
    """创建提示图标 - 灯泡"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 灯泡
    bulb_center_x, bulb_center_y = size * 0.5, size * 0.4
    bulb_radius = size * 0.2
    
    draw.ellipse([bulb_center_x - bulb_radius, bulb_center_y - bulb_radius,
                 bulb_center_x + bulb_radius, bulb_center_y + bulb_radius],
                fill=(251, 191, 36, 255), outline=(217, 119, 6, 255), width=2)
    
    # 灯泡底座
    base_width = size * 0.15
    base_height = size * 0.15
    draw.rectangle([bulb_center_x - base_width / 2, bulb_center_y + bulb_radius,
                   bulb_center_x + base_width / 2, bulb_center_y + bulb_radius + base_height],
                  fill=(107, 114, 128, 255), outline=(75, 85, 99, 255), width=2)
    
    # 光芒
    for angle in range(0, 360, 60):
        rad = angle * math.pi / 180
        x1 = bulb_center_x + bulb_radius * 1.3 * math.cos(rad)
        y1 = bulb_center_y + bulb_radius * 1.3 * math.sin(rad)
        x2 = bulb_center_x + bulb_radius * 1.6 * math.cos(rad)
        y2 = bulb_center_y + bulb_radius * 1.6 * math.sin(rad)
        draw.line([(x1, y1), (x2, y2)], fill=(251, 191, 36, 255), width=3)
    
    img.save(os.path.join(ASSETS_DIR, 'tips.png'))
    print('✓ 提示图标已生成')

def create_example_icon(size=256):
    """创建示例图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 文档
    x1, y1 = size * 0.2, size * 0.15
    x2, y2 = size * 0.8, size * 0.85
    
    draw.rectangle([x1, y1, x2, y2],
                  fill=(255, 255, 255, 255), outline=(99, 102, 241, 255), width=3)
    
    # 代码样式的内容
    line_positions = [0.3, 0.45, 0.6, 0.75]
    for i, pos in enumerate(line_positions):
        line_y = y1 + (y2 - y1) * pos
        line_length = size * (0.5 if i % 2 == 0 else 0.4)
        draw.line([(x1 + size * 0.1, line_y), (x1 + size * 0.1 + line_length, line_y)],
                 fill=(99, 102, 241, 255), width=2)
    
    img.save(os.path.join(ASSETS_DIR, 'example.png'))
    print('✓ 示例图标已生成')

def create_tech_icon(size=256):
    """创建技术图标 - 齿轮"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    center = size * 0.5
    outer_radius = size * 0.35
    inner_radius = size * 0.25
    
    # 绘制齿轮齿
    teeth_count = 8
    for i in range(teeth_count):
        angle1 = (i * 360 / teeth_count - 10) * math.pi / 180
        angle2 = (i * 360 / teeth_count + 10) * math.pi / 180
        
        points = [
            (center + inner_radius * math.cos(angle1), center + inner_radius * math.sin(angle1)),
            (center + outer_radius * math.cos(angle1), center + outer_radius * math.sin(angle1)),
            (center + outer_radius * math.cos(angle2), center + outer_radius * math.sin(angle2)),
            (center + inner_radius * math.cos(angle2), center + inner_radius * math.sin(angle2))
        ]
        draw.polygon(points, fill=(99, 102, 241, 255), outline=(79, 70, 229, 255), width=1)
    
    # 中心圆
    center_radius = size * 0.12
    draw.ellipse([center - center_radius, center - center_radius,
                 center + center_radius, center + center_radius],
                fill=(255, 255, 255, 255), outline=(99, 102, 241, 255), width=2)
    
    img.save(os.path.join(ASSETS_DIR, 'tech.png'))
    print('✓ 技术图标已生成')

def create_pair_icon(size=256):
    """创建配对图标 - 链接符号"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 两个圆环
    ring_radius = size * 0.15
    ring_width = int(size * 0.06)
    
    # 左圆环
    draw.ellipse([size * 0.2 - ring_radius, size * 0.5 - ring_radius,
                 size * 0.2 + ring_radius, size * 0.5 + ring_radius],
                outline=(99, 102, 241, 255), width=ring_width)
    
    # 右圆环
    draw.ellipse([size * 0.8 - ring_radius, size * 0.5 - ring_radius,
                 size * 0.8 + ring_radius, size * 0.5 + ring_radius],
                outline=(139, 92, 246, 255), width=ring_width)
    
    # 连接线
    draw.line([(size * 0.35, size * 0.5), (size * 0.65, size * 0.5)],
             fill=(99, 102, 241, 255), width=ring_width)
    
    img.save(os.path.join(ASSETS_DIR, 'pair.png'))
    print('✓ 配对图标已生成')

def create_warning_icon(size=256):
    """创建警告图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 三角形
    triangle = [
        (size * 0.5, size * 0.15),
        (size * 0.15, size * 0.85),
        (size * 0.85, size * 0.85)
    ]
    draw.polygon(triangle, fill=(245, 158, 11, 255), outline=(217, 119, 6, 255), width=3)
    
    # 感叹号
    # 竖线
    draw.rectangle([size * 0.475, size * 0.35, size * 0.525, size * 0.65],
                  fill=(255, 255, 255, 255))
    
    # 点
    dot_size = size * 0.04
    draw.ellipse([size * 0.5 - dot_size, size * 0.72,
                 size * 0.5 + dot_size, size * 0.72 + dot_size * 2],
                fill=(255, 255, 255, 255))
    
    img.save(os.path.join(ASSETS_DIR, 'warning.png'))
    print('✓ 警告图标已生成')

def create_error_icon(size=256):
    """创建错误图标"""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # 圆形背景
    draw.ellipse([size * 0.1, size * 0.1, size * 0.9, size * 0.9],
                fill=(239, 68, 68, 255), outline=(220, 38, 38, 255), width=3)
    
    # X标记
    width = int(size * 0.1)
    draw.line([(size * 0.35, size * 0.35), (size * 0.65, size * 0.65)],
             fill=(255, 255, 255, 255), width=width)
    draw.line([(size * 0.65, size * 0.35), (size * 0.35, size * 0.65)],
             fill=(255, 255, 255, 255), width=width)
    
    img.save(os.path.join(ASSETS_DIR, 'error.png'))
    print('✓ 错误图标已生成')

def main():
    """主函数 - 生成所有图标"""
    print('='  * 50)
    print('开始生成图片资源...')
    print('=' * 50)
    
    # 生成所有图标
    icon_generators = [
        create_logo,
        create_disguise_icon,
        create_batch_icon,
        create_info_icon,
        create_image_upload_icon,
        create_file_upload_icon,
        create_folder_icon,
        create_magic_icon,
        create_reset_icon,
        create_download_icon,
        create_success_icon,
        create_close_icon,
        create_file_icon,
        create_video_icon,
        create_archive_icon,
        create_plus_icon,
        create_images_icon,
        create_files_icon,
        create_question_icon,
        create_steps_icon,
        create_support_icon,
        create_tips_icon,
        create_example_icon,
        create_tech_icon,
        create_pair_icon,
        create_warning_icon,
        create_error_icon
    ]
    
    for generator in icon_generators:
        try:
            generator()
        except Exception as e:
            print(f'✗ 生成失败: {generator.__name__} - {str(e)}')
    
    print('=' * 50)
    print(f'所有图标已生成完成！')
    print(f'输出目录: {ASSETS_DIR}')
    print('=' * 50)

if __name__ == '__main__':
    main()

