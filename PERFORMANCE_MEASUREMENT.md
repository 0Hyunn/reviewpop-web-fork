# 성능 측정 가이드

## 현재 상태 (분리된 컴포넌트 구조)

### 번들 크기 측정 방법

1. **빌드 실행**:
   ```bash
   yarn build
   ```

2. **번들 크기 측정 스크립트 실행**:
   ```bash
   node scripts/measure-bundle-size.js
   ```

3. **수동 측정**:
   - `.next/static` 폴더에서 CampaignCard 관련 파일 크기 확인
   - 브라우저 DevTools의 Network 탭에서 로드된 파일 크기 확인

### 리렌더링 횟수 측정 방법

1. **개발 서버 실행**:
   ```bash
   yarn dev
   ```

2. **브라우저에서 확인**:
   - 개발 환경에서 자동으로 콘솔에 리렌더링 로그가 출력됩니다
   - 형식: `[Render] ComponentName: N회 렌더링 (time ms)`

3. **React DevTools Profiler 사용**:
   - React DevTools 확장 프로그램 설치
   - Profiler 탭에서 녹화 시작
   - 페이지 상호작용 (탭 전환, 스크롤 등)
   - 녹화 중지 후 각 컴포넌트의 렌더링 횟수 확인

4. **메트릭 확인**:
   - 브라우저 콘솔에서 `logRenderMetrics()` 함수 호출
   - 또는 `getRenderMetrics()` 함수로 데이터 가져오기

### 측정 시나리오

1. **초기 로드**: 페이지 첫 로드 시 각 컴포넌트의 렌더링 횟수
2. **탭 전환**: 신청 → 선정 → 후기 → 종료 탭 전환 시 리렌더링
3. **데이터 업데이트**: API 응답 후 리렌더링 횟수
4. **상호작용**: 버튼 클릭, 모달 열기 등 사용자 액션 시 리렌더링

## 측정 결과 기록

### 번들 크기 (분리된 구조)

| 항목 | 크기 | 비고 |
|------|------|------|
| 전체 .next 폴더 | - | 측정 필요 |
| static 폴더 | - | 측정 필요 |
| CampaignCard 관련 | - | 측정 필요 |
| CampaignPendingCard | - | 측정 필요 |
| CampaignSelectedCard | - | 측정 필요 |
| CampaignRejectedCard | - | 측정 필요 |
| CampaignReviewedCard | - | 측정 필요 |
| CampaignCompletedCard | - | 측정 필요 |

### 리렌더링 횟수 (분리된 구조)

| 시나리오 | CampaignCard | CampaignPendingCard | CampaignSelectedCard | CampaignRejectedCard | CampaignReviewedCard | CampaignCompletedCard |
|----------|--------------|---------------------|----------------------|----------------------|----------------------|-----------------------|
| 초기 로드 | - | - | - | - | - | - |
| 탭 전환 (신청→선정) | - | - | - | - | - | - |
| 탭 전환 (선정→후기) | - | - | - | - | - | - |
| 데이터 업데이트 | - | - | - | - | - | - |

## 다음 단계

1. 현재 측정 완료 후
2. 단일 컴포넌트 구조로 되돌리기
3. 동일한 방법으로 측정
4. 결과 비교

