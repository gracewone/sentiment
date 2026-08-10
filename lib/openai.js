/**
 * ==========================================================================
 * 모듈명: lib/openai.js
 * 설명: OpenAI API 연동 및 감성 분석 수행 헬퍼 모듈 (서버 전용)
 * ==========================================================================
 */

const OpenAI = require('openai');

/**
 * OpenAI 클라이언트 및 감성 분석 함수
 * @param {string} textToAnalyze - 사용자가 입력한 감성 분석 대상 문장
 * @returns {Promise<{sentiment: string, confidence: number, reason: string}>}
 */
async function analyzeSentimentWithOpenAI(textToAnalyze) {
  // 1. 필수 환경변수 존재 여부 검증 (보안: 브라우저에 노출되지 않는 서버 전용 변수)
  const apiKey = process.env.OPENAI_API_KEY;
  const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  if (!apiKey) {
    const error = new Error('OPENAI_API_KEY 환경변수가 설정되지 않았습니다.');
    error.code = 'MISSING_ENV_OPENAI_KEY';
    throw error;
  }

  // 2. OpenAI 클라이언트 인스턴스 생성
  const openai = new OpenAI({
    apiKey: apiKey,
  });

  // 3. System Prompt (AI 역할 및 반환 형식 명시)
  // Prompt Injection 방지를 위해 시스템 프롬프트와 사용자 데이터를 엄격히 구분합니다.
  const systemPrompt = `
You are an expert Sentiment Analysis AI.
Your task is to analyze the sentiment of the text provided by the user.

Strictly adhere to the following rules:
1. Determine the overall sentiment as EXACTLY one of these three values:
   - "positive"
   - "negative"
   - "neutral"
2. Determine your confidence level as an integer or float between 0 and 100 (e.g., 95).
3. Provide a brief, clear explanation in Korean (reason) for your judgment.
4. Output MUST be valid, raw JSON only. Do not include markdown block ticks (\`\`\`json).

Required JSON Output Structure:
{
  "sentiment": "positive" | "negative" | "neutral",
  "confidence": number (0 to 100),
  "reason": "한국어 판단 이유"
}
`.trim();

  // 4. OpenAI API 호출
  const completion = await openai.chat.completions.create({
    model: modelName,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `[Analyze the sentiment of the following text]:\n${textToAnalyze}` }
    ],
    temperature: 0.1,
    response_format: { type: "json_object" }
  });

  // 5. AI 응답 파싱 및 검증
  const rawContent = completion.choices[0]?.message?.content;
  if (!rawContent) {
    const error = new Error('OpenAI 응답 내용이 비어있습니다.');
    error.code = 'AI_RESPONSE_EMPTY';
    throw error;
  }

  let parsedData;
  try {
    parsedData = JSON.parse(rawContent);
  } catch (parseErr) {
    const error = new Error('AI 응답을 JSON으로 파싱할 수 없습니다.');
    error.code = 'AI_RESPONSE_INVALID_JSON';
    throw error;
  }

  // 6. 데이터 스키마 유효성 검증 (04-backend-openai.md 스펙 준수)
  const { sentiment, confidence, reason } = parsedData;

  // 6-1. sentiment 값 검증 (positive, negative, neutral 3가지 중 하나만 허용)
  const validSentiments = ['positive', 'negative', 'neutral'];
  if (!sentiment || !validSentiments.includes(sentiment.toLowerCase())) {
    const error = new Error(`유효하지 않은 sentiment 값입니다: ${sentiment}`);
    error.code = 'AI_RESPONSE_INVALID';
    throw error;
  }

  // 6-2. confidence 범위 검증 (0~100 숫자)
  const confNumber = Number(confidence);
  if (isNaN(confNumber) || confNumber < 0 || confNumber > 100) {
    const error = new Error(`유효하지 않은 confidence 범위입니다: ${confidence}`);
    error.code = 'AI_RESPONSE_INVALID';
    throw error;
  }

  // 6-3. reason 문자열 존재 여부 검증
  if (!reason || typeof reason !== 'string' || reason.trim() === '') {
    const error = new Error('AI 분석 이유(reason)가 비어있습니다.');
    error.code = 'AI_RESPONSE_INVALID';
    throw error;
  }

  // 7. 검증된 구조체 객체 반환
  return {
    sentiment: sentiment.toLowerCase(),
    confidence: Math.round(confNumber),
    reason: reason.trim()
  };
}

module.exports = {
  analyzeSentimentWithOpenAI
};
