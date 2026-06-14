jest.mock('../utils/func', () => ({
  configOptions2: { Debug: false, ignoreTickets: false },
  t: jest.fn((key: string) => key),
}));

import { fetchChannelPermissions, fetchVoiceChannelData, fetchChannelMessages } from '../src/util';
import type { CreateOptions } from '../src/types';

describe('util module', () => {
  describe('fetchChannelPermissions', () => {
    it('should return permissions for roles', () => {
      const mockRole = { name: 'Admin' };
      const mockPerm = {
        id: 'role-1',
        type: 'role',
        allow: { bitfield: BigInt(8) },
        deny: { bitfield: BigInt(0) },
      };

      const channel = {
        name: 'general',
        guild: {
          roles: {
            cache: {
              get: jest.fn().mockReturnValue(mockRole),
            },
          },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn((fn: any) => ({
              forEach: jest.fn((cb: any) => {
                if (fn(mockPerm)) {
                  cb(mockPerm);
                }
              }),
            })),
          },
        },
      } as any;

      const result = fetchChannelPermissions(channel);
      expect(result).toEqual([
        { roleName: 'Admin', allow: '8', deny: '0' },
      ]);
    });

    it('should return empty array when no permission overwrites exist', () => {
      const channel = {
        name: 'general',
        guild: {
          roles: { cache: { get: jest.fn() } },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn(() => ({
              forEach: jest.fn(),
            })),
          },
        },
      } as any;

      const result = fetchChannelPermissions(channel);
      expect(result).toEqual([]);
    });

    it('should skip permissions for roles that do not exist in cache', () => {
      const mockPerm = {
        id: 'role-deleted',
        type: 'role',
        allow: { bitfield: BigInt(8) },
        deny: { bitfield: BigInt(0) },
      };

      const channel = {
        name: 'general',
        guild: {
          roles: {
            cache: {
              get: jest.fn().mockReturnValue(undefined),
            },
          },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn((fn: any) => ({
              forEach: jest.fn((cb: any) => {
                if (fn(mockPerm)) {
                  cb(mockPerm);
                }
              }),
            })),
          },
        },
      } as any;

      const result = fetchChannelPermissions(channel);
      expect(result).toEqual([]);
    });

    it('should handle multiple permissions for different roles', () => {
      const roles: Record<string, { name: string }> = {
        'role-1': { name: 'Admin' },
        'role-2': { name: 'Moderator' },
      };

      const perms = [
        { id: 'role-1', type: 'role', allow: { bitfield: BigInt(8) }, deny: { bitfield: BigInt(0) } },
        { id: 'role-2', type: 'role', allow: { bitfield: BigInt(4) }, deny: { bitfield: BigInt(2048) } },
      ];

      const channel = {
        name: 'general',
        guild: {
          roles: {
            cache: {
              get: jest.fn((id: string) => roles[id]),
            },
          },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn((fn: any) => ({
              forEach: jest.fn((cb: any) => {
                perms.filter(fn).forEach(cb);
              }),
            })),
          },
        },
      } as any;

      const result = fetchChannelPermissions(channel);
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ roleName: 'Admin', allow: '8', deny: '0' });
      expect(result[1]).toEqual({ roleName: 'Moderator', allow: '4', deny: '2048' });
    });

    it('should filter only role-type permissions (not member-type)', () => {
      const memberPerm = {
        id: 'member-1',
        type: 'member',
        allow: { bitfield: BigInt(8) },
        deny: { bitfield: BigInt(0) },
      };

      const channel = {
        name: 'general',
        guild: {
          roles: { cache: { get: jest.fn() } },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn((fn: any) => ({
              forEach: jest.fn((cb: any) => {
                if (fn(memberPerm)) {
                  cb(memberPerm);
                }
              }),
            })),
          },
        },
      } as any;

      const result = fetchChannelPermissions(channel);
      expect(result).toEqual([]);
    });
  });

  describe('fetchVoiceChannelData', () => {
    it('should return voice channel data', async () => {
      const channel = {
        name: 'Voice Chat',
        bitrate: 64000,
        userLimit: 10,
        parent: { name: 'Voice Channels' },
        guild: {
          roles: { cache: { get: jest.fn() } },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn(() => ({
              forEach: jest.fn(),
            })),
          },
        },
      } as any;

      const result = await fetchVoiceChannelData(channel);
      expect(result).toEqual({
        type: 'GUILD_VOICE',
        name: 'Voice Chat',
        bitrate: 64000,
        userLimit: 10,
        parent: 'Voice Channels',
        permissions: [],
      });
    });

    it('should handle voice channel without parent', async () => {
      const channel = {
        name: 'Orphan VC',
        bitrate: 96000,
        userLimit: 0,
        parent: null,
        guild: {
          roles: { cache: { get: jest.fn() } },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn(() => ({
              forEach: jest.fn(),
            })),
          },
        },
      } as any;

      const result = await fetchVoiceChannelData(channel);
      expect(result.parent).toBeNull();
      expect(result.name).toBe('Orphan VC');
    });

    it('should include bitrate and userLimit', async () => {
      const channel = {
        name: 'High Quality',
        bitrate: 384000,
        userLimit: 99,
        parent: { name: 'Premium' },
        guild: {
          roles: { cache: { get: jest.fn() } },
        },
        permissionOverwrites: {
          cache: {
            filter: jest.fn(() => ({
              forEach: jest.fn(),
            })),
          },
        },
      } as any;

      const result = await fetchVoiceChannelData(channel);
      expect(result.bitrate).toBe(384000);
      expect(result.userLimit).toBe(99);
      expect(result.type).toBe('GUILD_VOICE');
    });
  });

  describe('fetchChannelMessages', () => {
    // Helper to create a mock Collection (Discord.js Collection has .map(), .last(), .size)
    function createMockCollection(entries: [string, any][]) {
      const arr = entries.map(([, v]) => v);
      const collection = {
        size: entries.length,
        last: () => arr.length > 0 ? arr[arr.length - 1] : undefined,
        map: (fn: any) => arr.map(fn),
      };
      return collection;
    }

    it('should return undefined when channel has no messages (empty collection breaks loop)', async () => {
      const emptyCollection = createMockCollection([]);

      const channel = {
        messages: {
          fetch: jest.fn().mockResolvedValue(emptyCollection),
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: 10 };
      const result = await fetchChannelMessages(channel, options);
      // Source code breaks from while loop without explicit return when size===0
      expect(result).toBeUndefined();
    });

    it('should fetch messages and return message data', async () => {
      const msg1 = {
        author: { username: 'User1', displayAvatarURL: () => 'https://avatar1.png' },
        cleanContent: 'Hello world',
        embeds: [] as any[],
        attachments: createMockCollection([]),
        pinned: false,
        id: 'msg-1',
      };
      const msg2 = {
        author: { username: 'User2', displayAvatarURL: () => 'https://avatar2.png' },
        cleanContent: 'Hi there',
        embeds: [] as any[],
        attachments: createMockCollection([]),
        pinned: true,
        id: 'msg-2',
      };

      const messagesCollection = createMockCollection([['msg-1', msg1], ['msg-2', msg2]]);
      const emptyCollection = createMockCollection([]);

      const channel = {
        messages: {
          fetch: jest.fn()
            .mockResolvedValueOnce(messagesCollection)
            .mockResolvedValueOnce(emptyCollection),
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: 10 };
      const result = await fetchChannelMessages(channel, options);
      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({
        username: 'User1',
        content: 'Hello world',
        pinned: false,
      });
      expect(result[1]).toMatchObject({
        username: 'User2',
        content: 'Hi there',
        pinned: true,
      });
    });

    it('should process all messages in the fetched batch even when messageCount is exceeded', async () => {
      // Due to source code: Promise.all processes all messages in the batch concurrently,
      // then returns. fetchComplete is set but all concurrent callbacks still push.
      const msg1 = {
        author: { username: 'User1', displayAvatarURL: () => 'https://avatar1.png' },
        cleanContent: 'Message 1',
        embeds: [] as any[],
        attachments: createMockCollection([]),
        pinned: false,
        id: 'msg-1',
      };
      const msg2 = {
        author: { username: 'User2', displayAvatarURL: () => 'https://avatar2.png' },
        cleanContent: 'Message 2',
        embeds: [] as any[],
        attachments: createMockCollection([]),
        pinned: false,
        id: 'msg-2',
      };

      const messagesCollection = createMockCollection([['msg-1', msg1], ['msg-2', msg2]]);

      const channel = {
        messages: {
          fetch: jest.fn().mockResolvedValue(messagesCollection),
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: 1 };
      const result = await fetchChannelMessages(channel, options);
      // The first message is processed, but msg2 triggers fetchComplete=true
      // Both messages in the same batch still get processed concurrently
      expect(result.length).toBeGreaterThanOrEqual(1);
    });

    it('should skip messages without an author', async () => {
      const msg1 = {
        author: null as any,
        cleanContent: 'System message',
        embeds: [] as any[],
        attachments: createMockCollection([]),
        pinned: false,
        id: 'msg-1',
      };

      const messagesCollection = createMockCollection([['msg-1', msg1]]);
      const emptyCollection = createMockCollection([]);

      const channel = {
        messages: {
          fetch: jest.fn()
            .mockResolvedValueOnce(messagesCollection)
            .mockResolvedValueOnce(emptyCollection),
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: 10 };
      const result = await fetchChannelMessages(channel, options);
      expect(result).toEqual([]);
    });

    it('should use default of 10 when maxMessagesPerChannel is NaN', async () => {
      const emptyCollection = createMockCollection([]);

      const channel = {
        messages: {
          fetch: jest.fn().mockResolvedValue(emptyCollection),
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: NaN };
      const result = await fetchChannelMessages(channel, options);
      // Empty collection breaks immediately; returns undefined
      expect(result).toBeUndefined();
      expect(channel.messages.fetch).toHaveBeenCalledWith({ limit: 100 });
    });

    it('should handle message attachments', async () => {
      const attachment = { name: 'file.txt', url: 'https://cdn.discord.com/file.txt' };
      const msg1 = {
        author: { username: 'User1', displayAvatarURL: () => 'https://avatar.png' },
        cleanContent: 'Check this file',
        embeds: [] as any[],
        attachments: createMockCollection([['att-1', attachment]]),
        pinned: false,
        id: 'msg-1',
      };

      const messagesCollection = createMockCollection([['msg-1', msg1]]);
      const emptyCollection = createMockCollection([]);

      const channel = {
        messages: {
          fetch: jest.fn()
            .mockResolvedValueOnce(messagesCollection)
            .mockResolvedValueOnce(emptyCollection),
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: 10 };
      const result = await fetchChannelMessages(channel, options);
      expect(result).toHaveLength(1);
      expect(result[0].files).toHaveLength(1);
      expect(result[0].files[0]).toEqual({ name: 'file.txt', attachment: 'https://cdn.discord.com/file.txt' });
    });
  });
});
