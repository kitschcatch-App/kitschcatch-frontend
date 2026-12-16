/**
 * 유틸: 채팅 메시지 목록 병합
 * 역할: 이력 조회·소켓 수신·내 전송 응답이 서로 겹치거나 순서가 바뀌어 도착해도
 *       messageId 기준으로 빠짐·중복 없는 목록을 만듭니다.
 */
type Identified = { messageId: number };

/**
 * 서버 이력을 현재 목록에 합친다. 서버는 이력을 항상 전체·생성순으로 내려주므로 이력을 기준으로 삼고,
 * 이력에 없는 항목(전송 중인 임시 메시지, 조회 도중 소켓으로 받은 메시지)만 뒤에 남긴다.
 */
export const mergeHistory = <T extends Identified & { isRead: boolean }>(current: T[], history: T[]): T[] => {
  const historyIds = new Set(history.map(m => m.messageId));
  const readIds = new Set(current.filter(m => m.isRead).map(m => m.messageId));
  return [
    // 조회 도중 읽음 이벤트가 먼저 반영됐을 수 있으므로 읽음 상태는 되돌리지 않는다
    ...history.map(m => (readIds.has(m.messageId) ? { ...m, isRead: true } : m)),
    ...current.filter(m => !historyIds.has(m.messageId)),
  ];
};

/** 같은 messageId가 없을 때만 뒤에 추가한다 */
export const appendMessage = <T extends Identified>(current: T[], message: T): T[] =>
  current.some(m => m.messageId === message.messageId) ? current : [...current, message];

/** 전송 응답을 받으면 임시 ID를 서버 ID로 교체한다. 이력 재조회로 이미 들어와 있으면 임시 메시지만 제거한다 */
export const confirmSentMessage = <T extends Identified>(current: T[], tempId: number, messageId: number): T[] =>
  current.some(m => m.messageId === messageId)
    ? current.filter(m => m.messageId !== tempId)
    : current.map(m => (m.messageId === tempId ? { ...m, messageId } : m));
