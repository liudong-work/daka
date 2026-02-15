// 初始化脚本 - 创建必要的目录和文件

const fs = require('fs');
const path = require('path');

const directories = [
  path.join(__dirname, '../logs'),
  path.join(__dirname, '../backups')
];

console.log('正在初始化项目...');

directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✓ 创建目录: ${dir}`);
  } else {
    console.log(`✓ 目录已存在: ${dir}`);
  }
});

console.log('初始化完成！');
