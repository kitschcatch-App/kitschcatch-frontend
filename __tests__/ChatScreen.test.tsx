/**
 * ChatScreen: 소켓 (재)구독 시 이력을 다시 조회해, 끊긴 동안 온 메시지를 채우는지 확인한다.
 */
import React from 'react';
import { act, create, ReactTestRenderer } from 'react-test-renderer';
import ChatScreen from '../screens/chat/ChatScreen';
import { chatAPI } from '../api/apiClient';

const mockConnect = jest.fn();
const mockSocket = { connect: mockConnect, disconnect: jest.fn(), sendReadReceipt: jest.fn() };
jest.mock('../hooks/useChatSocket', () => ({ useChatSocket: () => mockSocket }));
jest.mock('../api/apiClient', () => ({
  chatAPI: { getChatRoomDetail: jest.fn(), getMessages: jest.fn(), sendTextMessage: jest.fn() },
}));
jest.mock('../utils/secureStorage', () => ({ secureStorage: { getItem: jest.fn(() => Promise.resolve('1')) } }));
jest.mock('../contexts/MockModeContext', () => ({ useMockMode: () => ({ isMockMode: false }) }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const raw = (messageId: number) => ({
  messageId, chatRoomId: 7, senderId: 2, senderNickname: 'B', messageType: 'TEXT',
  content: `메시지${messageId}`, imageUrl: null, isRead: false, createdAt: '2026-12-17T00:00:00',
});
const shown = (tree: ReactTestRenderer) =>
  tree.root
    .findAll(n => (n.type as unknown) === 'Text' && /^메시지\d+$/.test(String(n.props.children)))
    .map(n => n.props.children);

it('재구독되면 이력을 다시 조회해 빠진 메시지를 순서대로, 중복 없이 채운다', async () => {
  const getMessages = chatAPI.getMessages as jest.Mock;
  (chatAPI.getChatRoomDetail as jest.Mock).mockResolvedValue({ data: { data: { postTitle: 't', postThumbnailImageUrl: null } } });
  getMessages.mockResolvedValueOnce({ data: { data: [raw(1)] } });

  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(
      <ChatScreen
        route={{ key: 'c', name: 'Chat', params: { chatRoomId: 7, opponentNickname: 'B', opponentId: 2 } } as any}
        navigation={{} as any}
      />,
    );
  });
  expect(shown(tree)).toEqual(['메시지1']);

  // 2·3이 끊긴 동안 저장됐고, 재구독 직후 4가 소켓과 이력 양쪽으로 도착
  const { onSubscribed, onMessage } = mockConnect.mock.calls[0][0];
  getMessages.mockResolvedValueOnce({ data: { data: [1, 2, 3, 4].map(raw) } });
  await act(async () => {
    onSubscribed();
    onMessage(raw(4));
  });

  expect(shown(tree)).toEqual(['메시지1', '메시지2', '메시지3', '메시지4']);
  await act(async () => tree.unmount());
});
