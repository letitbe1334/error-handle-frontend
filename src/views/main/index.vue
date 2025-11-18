<template>
  <div class="main-container">
    <h2>📝 Error 수집</h2>
    <div class="main-description">
      Backend와 Frontend에서 발생하는 오류를 수집하여 해당 도메인 담당자가 빠르게 확인할 수 있게 구성하는기 위함
    </div>
    <OrderContainer :title="motive.title" :items="motive.items" />
    <CardContainer 
      :title="resultCompare.title"
      :items="resultCompare.items"
    />
  </div>
</template>
<script setup lang="ts">
/******************************
 * #Important 사용하지 않는 로직, 변수 등 선언 X
 *******************************/

/******************************
 * @import_선언
 * TODO 아래 순서에 맞추어 import (각 순서 마다 띄우기)
 *  * 1. Dependency
 *  * 2. Utils
 *  * 3. Types
 *  * 4. Stores
 *  * 5. Vue
 *  * 6. Etc (생길 시 얘기.)
 *******************************/

/******************************
 * @컴포넌트_옵션_선언
 * TODO 이름 정의 (파일 이름 그대로 지정)
 *******************************/
defineOptions({
  name: 'mainIndex'
})

/******************************
 * @Pinia_store_선언
 * TODO 반응형 유지를 위해 storeToRefs 사용 (function은 사용 X)
 *******************************/
/******************************
 * @Emit_선언
 *******************************/

/******************************
 * @Vue_관련_선언 (ex. vue-router)
 *******************************/

/******************************
 * @Interface_선언
 *******************************/

/******************************
 * @inject_선언
 *******************************/

/******************************
 * @Props_선언
 * TODO type & default 작성
 *******************************/

/******************************
 * @VModel_선언
 *******************************/

/******************************
 * @Data_선언
 * TODO ref, reactive 사용, 불명확한 단어 사용 X (ex. data, date)
 *******************************/
const motive = ref({
  title: '🔥 이와 같은 작업을 하게된 동기!!',
  items: [
    'Backend에서는 GlobalExceptionHandler을 통해 발생하는 에러를 로깅하고 있으나 Frontend에서 발생하는 에러에 대해서는 로깅이 되고 있지 않음',
    'Backend에서도 log 테이블을 보지 않는 이상 에러가 발생했는지 여부를 알아차릴 수가 없음',
    '또한 Frontend는 PC(현업), 모바일(현업), PC(협력업체)로 나뉘어져 있어 에러가 발생했을시 어디서 나는지를 확인이 필요함',
    'app.config.errorHandler를 통해 Vue 컴포넌트 내부에서 발생하는 모든 오류 감지하게 함',
    '그 외에 발생하는 에러를 잡기위해 unhandledrejection, error에 대해 이벤트리스너를 추가',
    '해당 에러를 Backend로 보내 로깅처리',
    '로깅 성공 시 Temas 또는 SLACK 또는 메일로 담당자에게 전송처리',
    '담당자는 에러를 보고 필요시 레드마인에 등재하여 처리'
  ]
})
const resultCompare = ref({
  title: '👀 Error 수집/로깅 후 처리 순서',
  items: [
    { 
      headerContents: 'Global Error Handler 설정', 
      haveContents: true,
      isAggregated: true,
      aggregateContents: [
        { 
          laguageType: 'javascript',
          description: 'app.config.errorHandler를 통해 Vue 컴포넌트 내부에서 발생하는 모든 오류를 수집합니다',
          contents: `
  app.config.errorHandler = (err: unknown, instance: any, info: string) => {
    console.error('Frontend Global Error', err);
    console.error('Vue Component Instance:', instance.$);
    console.error('Error Info:', info);
  };`
        },
        { 
          laguageType: 'javascript',
          description: '그 외에 발생할 여지가 있는 부분에 대해 window.addEventListener 처리합니다.',
          contents: `
  // Promise에서 catch 없이 발생하는 오류 처리
  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    event.preventDefault(); // 일부 브라우저에서 기본 콘솔 로그 방지
    console.error('Error: ', event.reason);
  });
  // Vue 컴포넌트 외부에서 발생하는 일반적인 JavaScript 런타임 오류 처리
  window.addEventListener('error', (event: ErrorEvent) => {
    console.error('Error', event.error);
  });`
        },
      ],
    },
    { 
      headerContents: '발생한 에러 수집', 
      haveContents: true,
      isAggregated: true,
      aggregateContents: [
        { 
          laguageType: 'javascript',
          description: '발생한 에러들을 일정 시간(ex. 5s)동안 수집하며 그 시간동안 동일한 오류가 연속적으로 발생할 시 한번의 오류로 취급하게 하여 이후 backend로 전송할 시 부하를 줄이게 합니다.',
          contents: `async function sendErrorToBackend(errorData: Error): Promise<void> {
  console.log('Error payload prepared for backend:', errorData);
  const currentErrorKey = \`\$\{errorData.component\}|\$\{errorData.error.substring(0, 100)\}\`;

    // 동일 오류 중복 체크 (5초 내에 같은 오류가 났다면 무시)
    if (lastLoggedError === currentErrorKey) {
      console.warn('Suppressing duplicate error:', errorData.error);
      return;
    }

    // 오류 추가
    errorQueue.push(errorData);
    
    // 타이머가 설정되어 있다면 초기화하여 DEBOUNCE_DURATION_MS 동안 에러를 수집
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    // 타이머 설정: DEBOUNCE_DURATION_MS 후에 실제 전송 함수 호출
    debounceTimer = setTimeout(() => {
      // 타이머 만료 시, 누적된 오류들을 전송하고 상태 초기화
      processErrorQueueAndSend();
    }, DEBOUNCE_DURATION_MS);
}`
        },
      ],
    },
    { 
      headerContents: '수집된 에러 API server로 전송', 
      haveContents: true,
      isAggregated: true,
      aggregateContents: [
        { 
          laguageType: 'javascript',
          description: '수집된 데이터를 규격에 맞추어 payload를 작성한 후 전송합니다',
          contents: `async function processErrorQueueAndSend(): Promise<void> {
  // 큐가 비어있거나, 이미 처리 중인 경우 방지
  if (errorQueue.length === 0) {
    return;
  }

  // 현재 큐에 있는 모든 오류를 가져와서 비웁니다.
  const errorsToSend = [...errorQueue];
  errorQueue.length = 0; // 큐 비우기
  
  // 상태 업데이트: 현재 처리하는 오류를 '마지막 로그된 오류'로 기록
  // 큐의 첫 번째 오류를 대표 오류로 사용
  const representativeError = errorsToSend[0];
  lastLoggedError = \`\$\{representativeError.component\}|\$\{representativeError.error.substring(0, 100)\}\`;

  // 동일 오류 무시 타이머 설정
  setTimeout(() => {
    // IGNORE_DURATION_MS 후, 마지막 로그된 오류 상태를 초기화하여 다시 동일 오류를 받도록 허용
    lastLoggedError = null;
  }, IGNORE_DURATION_MS);

  // 백엔드 전송을 위한 Payload 준비
  // 짧은 시간 내에 여러 오류가 쌓였을 경우, 이를 한번에 전송함
  const userStore = useUserStore()
  const { user } = storeToRefs(userStore)
  const memberId = user.value.memberId || 0

  const payloads = errorsToSend.map((error) => {
    return {
      memberId: memberId,
      errorCode: error.info,
      site: 'Frontend',
      errorMessage: \`\$\{error.component}: \$\{error.error\}\`,
      stackTrace: error.stack,
      regId: memberId
    }
  })
  
  try {
    await $http({
      url: transactionConfig.log.error.url,
      method: 'post',
      data: payloads,
      isNotShowLoading: true
    })
  } catch (apiError) {
    console.error('Failed to log frontend error to backend API:', apiError);
  }
}`
        },
      ],
    },
    { 
      headerContents: '에러 저장 (해당 api는 jwt token이 없더라도 인증이 되도록 authorizeHttpRequests설정을 함)', 
      haveContents: true,
      isAggregated: true,
      aggregateContents: [
        { 
          laguageType: 'java',
          description: 'Backend에서 발생하는 오류를 저장하는 service와 연결하여 동일하게 에러로그를 저장하게 합니다.',
          contents: `
    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW) // 부모쪽에서 롤백이 되어도 무조건 커밋이 보장되게 처리
    public void saveErrorLog(ErrorLog errorLog) {
        try {
            errorLogRepository.save(errorLog);
            
            teamsWebhook.sendErrorWebhook(errorLog);
        } catch (Exception e) {
            // DB 저장 실패 시, 콘솔에만 로그를 남김
            log.error("Failed to save error log to DB: {}", e.getMessage());
        }
    }`
        },
      ],
    },
    { 
      headerContents: '담당자에게 알림', 
      haveContents: true,
      isAggregated: true,
      aggregateContents: [
        { 
          laguageType: 'java',
          description: 'SM 담당자가 확인할 수 있는 곳으로 웹훅 전송을 합니다.(해당 소스는 SLCAK)',
          contents: `
    public void sendErrorWebhook(ErrorLog log) {
        // DB 저장 후 웹훅 전송은 핵심 비즈니스 로직이 아니므로 비동기 처리합니다.
        // 웹훅 전송 실패가 메인 트랜잭션에 영향을 주지 않도록 하기 위함입니다.
        CompletableFuture.runAsync(() -> {
            try {
                // DB에서 가져온 Log Entity를 기반으로 Payload 생성
                String site = log.getSite();
                String payload = createSlackPayload(log, site.toUpperCase());

                webClient.post()
                        .uri(webhookUrl)
                        .contentType(MediaType.APPLICATION_JSON)
                        .bodyValue(payload)
                        .retrieve()
                        .toBodilessEntity()
                        .block();
            } catch (Exception e) {
                // 웹훅 전송 실패는 경고 로그로 남기고 무시
                System.err.println("Failed to send Slack webhook for Log ID " + log.getErrorLogId() + ": " + e.getMessage());
            }
        });
    }`
        },
        { 
          laguageType: 'image',
          description: '',
          contents: new URL('@/assets/images/compare/SLACK webhook.png', import.meta.url).href
        },
      ],
    },
  ]
})

/******************************
 * @Computed_선언
 *******************************/

/******************************
 * @Watch_선언
 *******************************/

/******************************
 * @Life_cycle_선언
 *******************************/

/******************************
 * @Function_선언
 * TODO function 주석 작성 (asdffunctionannotation 사용)
 *  * arrow function 사용해도 무관
 *******************************/

/******************************
 * @Provide_선언
 *  ! types 폴더에 type 명시
 *******************************/
</script>