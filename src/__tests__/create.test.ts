import { getBans, getRoles, getEmojis, getChannels } from '../src/create';
import type { CreateOptions } from '../src/types';

jest.mock('node-fetch', () => jest.fn());

describe('create module', () => {
  describe('getBans', () => {
    it('should return an empty array when there are no bans', async () => {
      const guild = {
        bans: {
          fetch: jest.fn().mockResolvedValue(new Map()),
        },
      } as any;

      const result = await getBans(guild);
      expect(result).toEqual([]);
    });

    it('should return ban data with id and reason', async () => {
      const bansMap = new Map();
      bansMap.set('1', { user: { id: '123' }, reason: 'spam' });
      bansMap.set('2', { user: { id: '456' }, reason: 'harassment' });

      const guild = {
        bans: {
          fetch: jest.fn().mockResolvedValue(bansMap),
        },
      } as any;

      const result = await getBans(guild);
      expect(result).toEqual([
        { id: '123', reason: 'spam' },
        { id: '456', reason: 'harassment' },
      ]);
    });

    it('should handle null reason', async () => {
      const bansMap = new Map();
      bansMap.set('1', { user: { id: '789' }, reason: null });

      const guild = {
        bans: {
          fetch: jest.fn().mockResolvedValue(bansMap),
        },
      } as any;

      const result = await getBans(guild);
      expect(result).toEqual([{ id: '789', reason: null }]);
    });
  });

  describe('getRoles', () => {
    it('should return an empty array when there are no roles', async () => {
      const rolesCache = {
        filter: jest.fn().mockReturnThis(),
        sort: jest.fn().mockReturnThis(),
        forEach: jest.fn(),
      };

      const guild = {
        id: 'guild-id',
        roles: { cache: rolesCache },
      } as any;

      const result = await getRoles(guild);
      expect(result).toEqual([]);
    });

    it('should return role data excluding managed roles', async () => {
      const roles = [
        {
          name: 'Admin',
          hexColor: '#ff0000',
          hoist: true,
          permissions: { bitfield: BigInt(8) },
          mentionable: false,
          position: 2,
          id: 'role-1',
          managed: false,
        },
        {
          name: '@everyone',
          hexColor: '#000000',
          hoist: false,
          permissions: { bitfield: BigInt(0) },
          mentionable: false,
          position: 0,
          id: 'guild-id',
          managed: false,
        },
      ];

      const guild = {
        id: 'guild-id',
        roles: {
          cache: {
            filter: jest.fn((fn: any) => ({
              sort: jest.fn((sortFn: any) => ({
                forEach: jest.fn((cb: any) => {
                  roles
                    .filter(fn)
                    .sort(sortFn)
                    .forEach(cb);
                }),
              })),
            })),
          },
        },
      } as any;

      const result = await getRoles(guild);
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: 'Admin',
        color: '#ff0000',
        hoist: true,
        permissions: '8',
        mentionable: false,
        position: 2,
        isEveryone: false,
      });
      expect(result[1]).toEqual({
        name: '@everyone',
        color: '#000000',
        hoist: false,
        permissions: '0',
        mentionable: false,
        position: 0,
        isEveryone: true,
      });
    });

    it('should filter out managed roles', async () => {
      const roles = [
        {
          name: 'BotRole',
          hexColor: '#00ff00',
          hoist: false,
          permissions: { bitfield: BigInt(0) },
          mentionable: false,
          position: 1,
          id: 'role-bot',
          managed: true,
        },
        {
          name: 'UserRole',
          hexColor: '#0000ff',
          hoist: false,
          permissions: { bitfield: BigInt(104324673) },
          mentionable: true,
          position: 1,
          id: 'role-user',
          managed: false,
        },
      ];

      const guild = {
        id: 'guild-id',
        roles: {
          cache: {
            filter: jest.fn((fn: any) => ({
              sort: jest.fn((sortFn: any) => ({
                forEach: jest.fn((cb: any) => {
                  roles
                    .filter(fn)
                    .sort(sortFn)
                    .forEach(cb);
                }),
              })),
            })),
          },
        },
      } as any;

      const result = await getRoles(guild);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('UserRole');
    });
  });

  describe('getEmojis', () => {
    it('should return emoji data with URL by default', async () => {
      const emojis = [
        { name: 'emoji1', url: 'https://cdn.discord.com/emoji1.png' },
        { name: 'emoji2', url: 'https://cdn.discord.com/emoji2.png' },
      ];

      const guild = {
        emojis: {
          cache: {
            forEach: jest.fn((cb: any) => emojis.forEach(cb)),
          },
        },
      } as any;

      const options: CreateOptions = {};
      const result = await getEmojis(guild, options);
      expect(result).toEqual([
        { name: 'emoji1', url: 'https://cdn.discord.com/emoji1.png' },
        { name: 'emoji2', url: 'https://cdn.discord.com/emoji2.png' },
      ]);
    });

    it('should return empty array when no emojis exist', async () => {
      const guild = {
        emojis: {
          cache: {
            forEach: jest.fn(),
          },
        },
      } as any;

      const options: CreateOptions = {};
      const result = await getEmojis(guild, options);
      expect(result).toEqual([]);
    });
  });

  describe('getChannels', () => {
    it('should return channels data structure with categories and others', async () => {
      const guild = {
        channels: {
          cache: {
            filter: jest.fn().mockReturnValue({
              sort: jest.fn().mockReturnValue({
                toJSON: jest.fn().mockReturnValue([]),
              }),
            }),
          },
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: 10 };
      const result = await getChannels(guild, options);
      expect(result).toHaveProperty('categories');
      expect(result).toHaveProperty('others');
      expect(result.categories).toEqual([]);
    });

    it('should handle categories with children channels', async () => {
      const mockTextChild = {
        type: 'GUILD_TEXT',
        name: 'general',
        nsfw: false,
        rateLimitPerUser: 0,
        parent: { name: 'Text Channels' },
        topic: 'General discussion',
        permissionOverwrites: {
          cache: {
            filter: jest.fn().mockReturnValue({
              forEach: jest.fn(),
            }),
          },
        },
        threads: { cache: { size: 0 } },
        messages: { fetch: jest.fn().mockResolvedValue(new Map()) },
      };

      const mockCategory = {
        name: 'Text Channels',
        type: 'GUILD_CATEGORY',
        permissionOverwrites: {
          cache: {
            filter: jest.fn().mockReturnValue({
              forEach: jest.fn(),
            }),
          },
        },
        children: {
          sort: jest.fn().mockReturnValue({
            toJSON: jest.fn().mockReturnValue([mockTextChild]),
          }),
        },
      };

      let filterCallCount = 0;
      const guild = {
        channels: {
          cache: {
            filter: jest.fn((fn: any) => {
              filterCallCount++;
              if (filterCallCount === 1) {
                return {
                  sort: jest.fn().mockReturnValue({
                    toJSON: jest.fn().mockReturnValue([mockCategory]),
                  }),
                };
              }
              return {
                sort: jest.fn().mockReturnValue({
                  toJSON: jest.fn().mockReturnValue([]),
                }),
              };
            }),
          },
        },
        roles: {
          cache: {
            get: jest.fn(),
          },
        },
      } as any;

      const options: CreateOptions = { maxMessagesPerChannel: 10 };
      const result = await getChannels(guild, options);
      expect(result.categories).toHaveLength(1);
      expect(result.categories[0].name).toBe('Text Channels');
      expect(result.categories[0].children).toHaveLength(1);
    });
  });
});
