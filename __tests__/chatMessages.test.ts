import { appendMessage, confirmSentMessage, mergeHistory } from '../utils/chatMessages';

const msg = (messageId: number, isRead = false) => ({ messageId, isRead });
const ids = (list: { messageId: number }[]) => list.map(m => m.messageId);
const TEMP = 1765900000000;

describe('mergeHistory', () => {
  it('끊긴 동안 빠진 메시지를 원래 순서대로 채운다', () => {
    expect(ids(mergeHistory([msg(1), msg(2), msg(6)], [1, 2, 3, 4, 5, 6].map(id => msg(id))))).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('이력에 없는 임시 메시지와 조회 도중 받은 메시지는 뒤에 남긴다', () => {
    expect(ids(mergeHistory([msg(1), msg(3), msg(TEMP)], [msg(1), msg(2)]))).toEqual([1, 2, 3, TEMP]);
  });

  it('읽음 상태는 최신 이력을 반영하되, 이미 읽음인 메시지를 되돌리지 않는다', () => {
    expect(mergeHistory([msg(1, true), msg(2)], [msg(1), msg(2, true)])).toEqual([msg(1, true), msg(2, true)]);
  });
});

describe('appendMessage', () => {
  it('이미 있는 messageId는 추가하지 않는다', () => {
    expect(ids(appendMessage([msg(1)], msg(2)))).toEqual([1, 2]);
    expect(ids(appendMessage([msg(1), msg(2)], msg(2)))).toEqual([1, 2]);
  });
});

describe('confirmSentMessage', () => {
  it('임시 ID를 서버 ID로 교체한다', () => {
    expect(ids(confirmSentMessage([msg(1), msg(TEMP)], TEMP, 2))).toEqual([1, 2]);
  });

  it('이력 재조회로 같은 메시지가 먼저 들어와 있으면 임시 메시지만 제거한다', () => {
    expect(ids(confirmSentMessage([msg(1), msg(2), msg(TEMP)], TEMP, 2))).toEqual([1, 2]);
  });
});
