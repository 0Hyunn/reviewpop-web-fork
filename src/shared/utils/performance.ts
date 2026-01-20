/**
 * 성능 측정 유틸리티
 * 리렌더링 횟수 추적 및 성능 메트릭 수집
 */

interface RenderMetrics {
  componentName: string;
  renderCount: number;
  lastRenderTime: number;
  totalRenderTime: number;
  firstRenderTime: number;
}

// 전역 성능 메트릭 저장소
const renderMetrics = new Map<string, RenderMetrics>();

// 브라우저 전역 객체에 함수 노출 (개발 환경에서만)
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  (window as any).__PERFORMANCE_UTILS__ = {
    getRenderMetrics: () => getRenderMetrics(),
    logRenderMetrics: () => logRenderMetrics(),
    resetRenderMetrics: () => resetRenderMetrics(),
  };
}

/**
 * 컴포넌트 리렌더링 추적
 * @param componentName - 컴포넌트 이름
 * @param enabled - 추적 활성화 여부 (환경 변수로 제어)
 */
export function trackRender(componentName: string, enabled = true) {
  if (!enabled || typeof window === 'undefined') {
    return;
  }

  const now = performance.now();
  const existing = renderMetrics.get(componentName);

  if (existing) {
    const timeSinceLastRender = now - existing.lastRenderTime;
    existing.renderCount += 1;
    existing.lastRenderTime = now;
    existing.totalRenderTime += timeSinceLastRender;
  } else {
    renderMetrics.set(componentName, {
      componentName,
      renderCount: 1,
      lastRenderTime: now,
      totalRenderTime: 0,
      firstRenderTime: now,
    });
  }

  // 개발 환경에서만 콘솔 로그 출력 (너무 많은 로그 방지를 위해 간소화)
  if (process.env.NODE_ENV === 'development') {
    const metrics = renderMetrics.get(componentName);
    // 첫 렌더링과 10의 배수 렌더링만 로그 출력
    if (metrics && (metrics.renderCount === 1 || metrics.renderCount % 10 === 0)) {
      console.log(`[Render] ${componentName}: ${metrics.renderCount}회 렌더링`);
    }
  }
}

/**
 * 모든 리렌더링 메트릭 가져오기
 */
export function getRenderMetrics(): Map<string, RenderMetrics> {
  return new Map(renderMetrics);
}

/**
 * 리렌더링 메트릭 초기화
 */
export function resetRenderMetrics() {
  renderMetrics.clear();
}

/**
 * 리렌더링 메트릭을 콘솔에 출력
 */
export function logRenderMetrics() {
  if (typeof window === 'undefined') {
    return;
  }

  const metrics = Array.from(renderMetrics.values()).sort((a, b) => b.renderCount - a.renderCount);

  console.group('📊 리렌더링 메트릭');
  if (metrics.length === 0) {
    console.log('측정된 메트릭이 없습니다.');
  } else {
    console.table(
      metrics.map((metric) => ({
        컴포넌트: metric.componentName,
        렌더링_횟수: metric.renderCount,
        평균_간격:
          metric.renderCount > 1
            ? `${(metric.totalRenderTime / (metric.renderCount - 1) / 1000).toFixed(2)}초`
            : '-',
        첫_렌더링: `${((metric.firstRenderTime - performance.timeOrigin) / 1000).toFixed(2)}초`,
      })),
    );
    console.log(
      `\n총 ${metrics.length}개 컴포넌트, 총 ${metrics.reduce((sum, m) => sum + m.renderCount, 0)}회 렌더링`,
    );
  }
  console.groupEnd();
}

/**
 * React Hook으로 리렌더링 추적
 * @param componentName - 컴포넌트 이름
 * @param enabled - 추적 활성화 여부
 *
 * @example
 * ```tsx
 * import { useRenderTracking } from '@shared/utils/performance';
 *
 * function MyComponent() {
 *   useRenderTracking('MyComponent');
 *   return <div>...</div>;
 * }
 * ```
 *
 * 주의: 이 함수는 컴포넌트 내부에서 직접 useEffect를 사용하는 것이 더 명확합니다.
 * 이 함수는 호환성을 위해 제공되지만, 직접 useEffect를 사용하는 것을 권장합니다.
 */
export function useRenderTracking(componentName: string, enabled = true) {
  // 이 함수는 실제로는 사용하지 않습니다.
  // 각 컴포넌트에서 직접 useEffect를 사용하는 것이 더 명확합니다.
  if (typeof window === 'undefined') {
    return;
  }
  // 실제 구현은 각 컴포넌트에서 useEffect를 직접 사용하도록 합니다.
}
