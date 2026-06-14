import { loadConfig, loadRoles, loadAFK, loadEmojis, loadBans, loadEmbedChannel } from '../src/load';
import type { BackupData } from '../src/types';

describe('load module', () => {
  const createMockGuild = (overrides: any = {}) => ({
    id: 'guild-id',
    setName: jest.fn().mockResolvedValue({}),
    setIcon: jest.fn().mockResolvedValue({}),
    setSplash: jest.fn().mockResolvedValue({}),
    setBanner: jest.fn().mockResolvedValue({}),
    setVerificationLevel: jest.fn().mockResolvedValue({}),
    setDefaultMessageNotifications: jest.fn().mockResolvedValue({}),
    setExplicitContentFilter: jest.fn().mockResolvedValue({}),
    features: [],
    roles: {
      cache: {
        get: jest.fn(),
      },
      create: jest.fn(),
    },
    channels: {
      cache: {
        find: jest.fn(),
      },
    },
    emojis: {
      create: jest.fn(),
    },
    members: {
      ban: jest.fn(),
    },
    setWidgetSettings: jest.fn().mockResolvedValue({}),
    setAFKChannel: jest.fn().mockResolvedValue({}),
    setAFKTimeout: jest.fn().mockResolvedValue({}),
    ...overrides,
  });

  const createMockBackupData = (overrides: any = {}): BackupData => ({
    name: 'Test Server',
    verificationLevel: 'NONE' as any,
    explicitContentFilter: 'DISABLED' as any,
    defaultMessageNotifications: 'ALL_MESSAGES' as any,
    widget: { enabled: false, channel: null },
    channels: { categories: [], others: [] },
    roles: [],
    bans: [],
    emojis: [],
    createdTimestamp: Date.now(),
    guildID: 'guild-id',
    id: '123456789',
    ...overrides,
  });

  describe('loadConfig', () => {
    it('should set guild name when provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ name: 'New Server Name' });

      await loadConfig(guild as any, backupData);
      expect(guild.setName).toHaveBeenCalledWith('New Server Name');
    });

    it('should set icon from base64 when iconBase64 is provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ iconBase64: 'aWNvbg==' });

      await loadConfig(guild as any, backupData);
      expect(guild.setIcon).toHaveBeenCalledWith(Buffer.from('aWNvbg==', 'base64'));
    });

    it('should set icon from URL when only iconURL is provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ iconURL: 'https://example.com/icon.png' });

      await loadConfig(guild as any, backupData);
      expect(guild.setIcon).toHaveBeenCalledWith('https://example.com/icon.png');
    });

    it('should set splash from base64 when splashBase64 is provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ splashBase64: 'c3BsYXNo' });

      await loadConfig(guild as any, backupData);
      expect(guild.setSplash).toHaveBeenCalledWith(Buffer.from('c3BsYXNo', 'base64'));
    });

    it('should set splash from URL when only splashURL is provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ splashURL: 'https://example.com/splash.png' });

      await loadConfig(guild as any, backupData);
      expect(guild.setSplash).toHaveBeenCalledWith('https://example.com/splash.png');
    });

    it('should set banner from base64 when bannerBase64 is provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ bannerBase64: 'YmFubmVy' });

      await loadConfig(guild as any, backupData);
      expect(guild.setBanner).toHaveBeenCalledWith(Buffer.from('YmFubmVy', 'base64'));
    });

    it('should set banner from URL when only bannerURL is provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ bannerURL: 'https://example.com/banner.png' });

      await loadConfig(guild as any, backupData);
      expect(guild.setBanner).toHaveBeenCalledWith('https://example.com/banner.png');
    });

    it('should set verification level when provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ verificationLevel: 'HIGH' as any });

      await loadConfig(guild as any, backupData);
      expect(guild.setVerificationLevel).toHaveBeenCalledWith('HIGH');
    });

    it('should set default message notifications when provided', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ defaultMessageNotifications: 'ONLY_MENTIONS' as any });

      await loadConfig(guild as any, backupData);
      expect(guild.setDefaultMessageNotifications).toHaveBeenCalledWith('ONLY_MENTIONS');
    });

    it('should set explicit content filter only when guild has COMMUNITY feature', async () => {
      const guild = createMockGuild({ features: ['COMMUNITY'] });
      const backupData = createMockBackupData({ explicitContentFilter: 'ALL_MEMBERS' as any });

      await loadConfig(guild as any, backupData);
      expect(guild.setExplicitContentFilter).toHaveBeenCalledWith('ALL_MEMBERS');
    });

    it('should NOT set explicit content filter when guild lacks COMMUNITY feature', async () => {
      const guild = createMockGuild({ features: [] });
      const backupData = createMockBackupData({ explicitContentFilter: 'ALL_MEMBERS' as any });

      await loadConfig(guild as any, backupData);
      expect(guild.setExplicitContentFilter).not.toHaveBeenCalled();
    });

    it('should not call any setters for empty/null properties', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({
        name: '',
        iconURL: undefined,
        iconBase64: undefined,
        splashURL: undefined,
        splashBase64: undefined,
        bannerURL: undefined,
        bannerBase64: undefined,
        verificationLevel: null,
        defaultMessageNotifications: null,
        explicitContentFilter: null,
      });

      await loadConfig(guild as any, backupData);
      expect(guild.setName).not.toHaveBeenCalled();
      expect(guild.setIcon).not.toHaveBeenCalled();
      expect(guild.setSplash).not.toHaveBeenCalled();
      expect(guild.setBanner).not.toHaveBeenCalled();
      expect(guild.setVerificationLevel).not.toHaveBeenCalled();
      expect(guild.setDefaultMessageNotifications).not.toHaveBeenCalled();
    });
  });

  describe('loadRoles', () => {
    it('should create regular roles', async () => {
      const createdRole = { name: 'Admin' };
      const guild = createMockGuild({
        roles: {
          cache: { get: jest.fn() },
          create: jest.fn().mockResolvedValue(createdRole),
        },
      });

      const backupData = createMockBackupData({
        roles: [
          {
            name: 'Admin',
            color: '#ff0000',
            hoist: true,
            permissions: '8',
            mentionable: false,
            position: 2,
            isEveryone: false,
          },
        ],
      });

      // Mock console.log to suppress output
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const result = await loadRoles(guild as any, backupData);
      consoleSpy.mockRestore();

      expect(guild.roles.create).toHaveBeenCalledWith({
        name: 'Admin',
        color: '#ff0000',
        hoist: true,
        permissions: BigInt(8),
        mentionable: false,
      });
      expect(result).toHaveLength(1);
    });

    it('should edit the @everyone role instead of creating new', async () => {
      const everyoneRole = {
        edit: jest.fn().mockResolvedValue({ name: '@everyone' }),
      };
      const guild = createMockGuild({
        roles: {
          cache: { get: jest.fn().mockReturnValue(everyoneRole) },
          create: jest.fn(),
        },
      });

      const backupData = createMockBackupData({
        roles: [
          {
            name: '@everyone',
            color: '#000000',
            hoist: false,
            permissions: '0',
            mentionable: false,
            position: 0,
            isEveryone: true,
          },
        ],
      });

      const result = await loadRoles(guild as any, backupData);

      expect(guild.roles.cache.get).toHaveBeenCalledWith('guild-id');
      expect(everyoneRole.edit).toHaveBeenCalledWith({
        name: '@everyone',
        color: '#000000',
        permissions: BigInt(0),
        mentionable: false,
      });
      expect(guild.roles.create).not.toHaveBeenCalled();
    });

    it('should return empty array when no roles in backup', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ roles: [] });

      const result = await loadRoles(guild as any, backupData);
      expect(result).toEqual([]);
    });
  });

  describe('loadAFK', () => {
    it('should set AFK channel and timeout when afk data is present', async () => {
      const voiceChannel = { name: 'AFK', type: 'GUILD_VOICE' };
      const guild = createMockGuild({
        channels: {
          cache: {
            find: jest.fn((fn: any) => {
              if (fn(voiceChannel)) return voiceChannel;
              return undefined;
            }),
          },
        },
      });

      const backupData = createMockBackupData({
        afk: { name: 'AFK', timeout: 300 },
      });

      await loadAFK(guild as any, backupData);
      expect(guild.setAFKChannel).toHaveBeenCalled();
      expect(guild.setAFKTimeout).toHaveBeenCalledWith(300);
    });

    it('should not call setAFKChannel/setAFKTimeout when afk is null', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ afk: null });

      const result = await loadAFK(guild as any, backupData);
      expect(guild.setAFKChannel).not.toHaveBeenCalled();
      expect(guild.setAFKTimeout).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe('loadEmojis', () => {
    it('should create emojis from URL', async () => {
      const guild = createMockGuild({
        emojis: {
          create: jest.fn().mockResolvedValue({ name: 'cool' }),
        },
      });

      const backupData = createMockBackupData({
        emojis: [
          { name: 'cool', url: 'https://cdn.discord.com/emoji/cool.png' },
        ],
      });

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const result = await loadEmojis(guild as any, backupData);
      consoleSpy.mockRestore();

      expect(guild.emojis.create).toHaveBeenCalledWith(
        'https://cdn.discord.com/emoji/cool.png',
        'cool'
      );
      expect(result).toHaveLength(1);
    });

    it('should create emojis from base64', async () => {
      const guild = createMockGuild({
        emojis: {
          create: jest.fn().mockResolvedValue({ name: 'cool' }),
        },
      });

      const backupData = createMockBackupData({
        emojis: [{ name: 'cool', base64: 'aW1hZ2U=' }],
      });

      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const result = await loadEmojis(guild as any, backupData);
      consoleSpy.mockRestore();

      expect(guild.emojis.create).toHaveBeenCalledWith(
        Buffer.from('aW1hZ2U=', 'base64'),
        'cool'
      );
    });

    it('should return empty array when no emojis in backup', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ emojis: [] });

      const result = await loadEmojis(guild as any, backupData);
      expect(result).toEqual([]);
    });
  });

  describe('loadBans', () => {
    it('should ban users with reason', async () => {
      const guild = createMockGuild({
        members: {
          ban: jest.fn().mockResolvedValue('banned'),
        },
      });

      const backupData = createMockBackupData({
        bans: [
          { id: '123', reason: 'spam' },
          { id: '456', reason: 'harassment' },
        ],
      });

      const result = await loadBans(guild as any, backupData);
      expect(guild.members.ban).toHaveBeenCalledTimes(2);
      expect(guild.members.ban).toHaveBeenCalledWith('123', { reason: 'spam' });
      expect(guild.members.ban).toHaveBeenCalledWith('456', { reason: 'harassment' });
      expect(result).toHaveLength(2);
    });

    it('should return empty array when no bans in backup', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({ bans: [] });

      const result = await loadBans(guild as any, backupData);
      expect(result).toEqual([]);
    });
  });

  describe('loadEmbedChannel', () => {
    it('should set widget settings when widget channel exists', async () => {
      const widgetChannel = { name: 'welcome' };
      const guild = createMockGuild({
        channels: {
          cache: {
            find: jest.fn((fn: any) => {
              if (fn(widgetChannel)) return widgetChannel;
              return undefined;
            }),
          },
        },
      });

      const backupData = createMockBackupData({
        widget: { enabled: true, channel: 'welcome' },
      });

      await loadEmbedChannel(guild as any, backupData);
      expect(guild.setWidgetSettings).toHaveBeenCalled();
    });

    it('should not set widget settings when widget channel is null', async () => {
      const guild = createMockGuild();
      const backupData = createMockBackupData({
        widget: { enabled: false, channel: null },
      });

      const result = await loadEmbedChannel(guild as any, backupData);
      expect(guild.setWidgetSettings).not.toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });
});
