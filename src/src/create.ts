import type {
    BanData,
    CategoryData,
    ChannelsData,
    CreateOptions,
    EmojiData,
    RoleData,
    TextChannelData,
    VoiceChannelData
} from './types';
import type { CategoryChannel, Collection, Guild, GuildChannel, Snowflake, TextChannel, ThreadChannel, VoiceChannel } from 'discord.js-selfbot-v13';
import { fetchChannelPermissions, fetchTextChannelData, fetchVoiceChannelData } from './util';
import { fetchImageAsBase64 } from '../utils/shared';

/**
 * Returns an array with the banned members of the guild
 * @param {Guild} guild The Discord guild
 * @returns {Promise<BanData[]>} The banned members
 */
export async function getBans(guild: Guild) {
    const bans: BanData[] = [];
    const cases = await guild.bans.fetch(); // Gets the list of the banned members
    cases.forEach((ban) => {
        bans.push({
            id: ban.user.id, // Banned member ID
            reason: ban.reason // Ban reason
        });
    });
    return bans;
}

/**
 * Returns an array with the roles of the guild
 * @param {Guild} guild The discord guild
 * @returns {Promise<RoleData[]>} The roles of the guild
 */
export async function getRoles(guild: Guild) {
    const roles: RoleData[] = [];
    guild.roles.cache
        .filter((role) => !role.managed)
        .sort((a, b) => b.position - a.position)
        .forEach((role) => {
            const roleData = {
                name: role.name,
                color: role.hexColor,
                hoist: role.hoist,
                permissions: role.permissions.bitfield.toString(),
                mentionable: role.mentionable,
                position: role.position,
                isEveryone: guild.id === role.id
            };
            roles.push(roleData);
        });
    return roles;
}

/**
 * Returns an array with the emojis of the guild
 * @param {Guild} guild The discord guild
 * @param {CreateOptions} options The backup options
 * @returns {Promise<EmojiData[]>} The emojis of the guild
 */
export async function getEmojis(guild: Guild, options: CreateOptions) {
    const emojis: EmojiData[] = [];
    guild.emojis.cache.forEach(async (emoji) => {
        const eData: EmojiData = {
            name: emoji.name
        };
        if (options.saveImages && options.saveImages === 'base64') {
            eData.base64 = await fetchImageAsBase64(emoji.url);
        } else {
            eData.url = emoji.url;
        }
        emojis.push(eData);
    });
    return emojis;
}

/**
 * Returns an array with the channels of the guild
 * @param {Guild} guild The discord guild
 * @param {CreateOptions} options The backup options
 * @returns {ChannelData[]} The channels of the guild
 */
async function fetchSingleChannelData(
    channel: TextChannel | VoiceChannel | GuildChannel,
    options: CreateOptions
): Promise<TextChannelData | VoiceChannelData> {
    if (channel.type === 'GUILD_TEXT' || channel.type === 'GUILD_NEWS') {
        return fetchTextChannelData(channel as TextChannel, options);
    }
    return fetchVoiceChannelData(channel as VoiceChannel);
}

export async function getChannels(guild: Guild, options: CreateOptions) {
    return new Promise<ChannelsData>(async (resolve) => {
        const channels: ChannelsData = {
            categories: [],
            others: []
        };
        const categories = (guild.channels.cache
            .filter((ch) => ch.type === 'GUILD_CATEGORY') as Collection<Snowflake, CategoryChannel>)
            .sort((a, b) => a.position - b.position)
            .toJSON() as CategoryChannel[]; 
        for (const category of categories) {
            const categoryData: CategoryData = {
                name: category.name,
                permissions: fetchChannelPermissions(category),
                children: []
            };
            const children = category.children.sort((a, b) => a.position - b.position).toJSON();
            for (const child of children) {
                categoryData.children.push(await fetchSingleChannelData(child, options));
            }
            channels.categories.push(categoryData);
        }
        const others = (guild.channels.cache
            .filter((ch) => {
                return !ch.parent && ch.type !== 'GUILD_CATEGORY'
                    && ch.type !== 'GUILD_STORE'
                    && ch.type !== 'GUILD_NEWS_THREAD' && ch.type !== 'GUILD_PRIVATE_THREAD' && ch.type !== 'GUILD_PUBLIC_THREAD'
            }) as Collection<Snowflake, Exclude<GuildChannel, ThreadChannel>>)
            .sort((a, b) => a.position - b.position)
            .toJSON();
        for (const channel of others) {
            channels.others.push(await fetchSingleChannelData(channel, options));
        }
        resolve(channels);
    });
}
