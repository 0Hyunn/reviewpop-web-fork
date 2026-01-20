#!/usr/bin/env node

/**
 * 번들 크기 측정 스크립트
 * .next 폴더의 빌드 결과물 크기를 분석합니다.
 */

const fs = require('fs');
const path = require('path');

const NEXT_DIR = path.join(__dirname, '..', '.next');
const STATIC_DIR = path.join(NEXT_DIR, 'static');

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function getFileSize(filePath) {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (error) {
    return 0;
  }
}

function getDirectorySize(dirPath) {
  let totalSize = 0;
  try {
    const files = fs.readdirSync(dirPath);
    files.forEach((file) => {
      const filePath = path.join(dirPath, file);
      const stats = fs.statSync(filePath);
      if (stats.isDirectory()) {
        totalSize += getDirectorySize(filePath);
      } else {
        totalSize += stats.size;
      }
    });
  } catch (error) {
    // 디렉토리가 없으면 무시
  }
  return totalSize;
}

function findLargestFiles(dirPath, maxFiles = 10) {
  const files = [];
  try {
    const items = fs.readdirSync(dirPath);
    items.forEach((item) => {
      const itemPath = path.join(dirPath, item);
      const stats = fs.statSync(itemPath);
      if (stats.isDirectory()) {
        files.push(...findLargestFiles(itemPath, maxFiles));
      } else {
        files.push({ path: itemPath, size: stats.size });
      }
    });
  } catch (error) {
    // 디렉토리가 없으면 무시
  }
  return files.sort((a, b) => b.size - a.size).slice(0, maxFiles);
}

console.log('📦 번들 크기 측정 중...\n');

if (!fs.existsSync(NEXT_DIR)) {
  console.error('❌ .next 폴더를 찾을 수 없습니다. 먼저 `yarn build`를 실행하세요.');
  process.exit(1);
}

// 전체 .next 폴더 크기
const totalSize = getDirectorySize(NEXT_DIR);
console.log(`전체 .next 폴더 크기: ${formatBytes(totalSize)}\n`);

// static 폴더 크기
if (fs.existsSync(STATIC_DIR)) {
  const staticSize = getDirectorySize(STATIC_DIR);
  console.log(`static 폴더 크기: ${formatBytes(staticSize)}\n`);

  // 가장 큰 파일들
  console.log('가장 큰 파일 Top 10:');
  const largestFiles = findLargestFiles(STATIC_DIR, 10);
  largestFiles.forEach((file, index) => {
    const relativePath = path.relative(STATIC_DIR, file.path);
    console.log(`  ${index + 1}. ${relativePath}: ${formatBytes(file.size)}`);
  });
}

// CampaignCard 관련 파일 찾기
console.log('\n🔍 CampaignCard 관련 파일 검색 중...');
function searchCampaignCardFiles(dirPath, results = []) {
  try {
    const items = fs.readdirSync(dirPath);
    items.forEach((item) => {
      const itemPath = path.join(dirPath, item);
      const stats = fs.statSync(itemPath);
      if (stats.isDirectory()) {
        searchCampaignCardFiles(itemPath, results);
      } else if (item.includes('CampaignCard') || item.includes('campaign-card')) {
        results.push({ path: itemPath, size: stats.size });
      }
    });
  } catch (error) {
    // 무시
  }
  return results;
}

const campaignCardFiles = searchCampaignCardFiles(STATIC_DIR);
if (campaignCardFiles.length > 0) {
  console.log('\nCampaignCard 관련 파일:');
  campaignCardFiles.forEach((file) => {
    const relativePath = path.relative(STATIC_DIR, file.path);
    console.log(`  - ${relativePath}: ${formatBytes(file.size)}`);
  });
  const totalCampaignCardSize = campaignCardFiles.reduce((sum, file) => sum + file.size, 0);
  console.log(`\n총 CampaignCard 관련 크기: ${formatBytes(totalCampaignCardSize)}`);
} else {
  console.log('CampaignCard 관련 파일을 찾을 수 없습니다.');
}

console.log('\n✅ 측정 완료');
