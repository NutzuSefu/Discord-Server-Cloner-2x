import gradient from "gradient-string";
import nodeFetch from "node-fetch";
import type { Guild, OverwriteData } from "discord.js-selfbot-v13";
import type { ChannelPermissionsData, ChannelsData } from "../src/types";

// ---------------------------------------------------------------------------
// Gradient color presets
// ---------------------------------------------------------------------------
export const gradients = {
  fire: ["#ff4500", "#ffa500", "#ff6347"] as [string, string, string],
  purplePink: ["purple", "pink"] as [string, string],
  redOrange: ["red", "orange"] as [string, string],
  redDark: ["red", "darkred"] as [string, string],
  blueViolet: ["#43a1ff", "#8a3ffc", "#3c0080"] as [string, string, string],
  goldRole: ["#ffcc00", "#0099cc", "#9933cc"] as [string, string, string],
  greenInput: ["#5bb409", "#6ed60e", "#e8fad8"] as [string, string, string],
  yellowOrange: ["#FFEB3B", "#FFC107", "#FF9800", "#FF5722"] as [string, string, string, string],
  darkBlue: ["darkblue", "blue"] as [string, string],
  blueInfo: ["#2180db", "#75a1cb", "#78a5d3"] as [string, string, string],
} as const;

// ---------------------------------------------------------------------------
// Fetch an image URL and return its base64 representation
// ---------------------------------------------------------------------------
export async function fetchImageAsBase64(url: string): Promise<string> {
  const res = await nodeFetch(url);
  const buf = await res.buffer();
  return buf.toString("base64");
}

// ---------------------------------------------------------------------------
// Resolve ChannelPermissionsData[] into OverwriteData[] using guild roles
// ---------------------------------------------------------------------------
export function resolvePermissionOverwrites(
  guild: Guild,
  permissions: ChannelPermissionsData[]
): OverwriteData[] {
  const overwrites: OverwriteData[] = [];
  permissions.forEach((perm) => {
    const role = guild.roles.cache.find((r) => r.name === perm.roleName);
    if (role) {
      overwrites.push({
        id: role.id,
        allow: BigInt(perm.allow),
        deny: BigInt(perm.deny),
      });
    }
  });
  return overwrites;
}

// ---------------------------------------------------------------------------
// Count total channels across categories and uncategorized
// ---------------------------------------------------------------------------
export function countChannels(channels: ChannelsData): number {
  let count = 0;
  channels.categories.forEach((cat) => {
    count += cat.children.length;
  });
  count += channels.others.length;
  return count;
}

// ---------------------------------------------------------------------------
// Handle a Discord login error and print a user-friendly message
// ---------------------------------------------------------------------------
export function handleLoginError(error: Error): void {
  console.clear();
  if (error.message === "An invalid token was provided.") {
    console.log(gradient(gradients.redOrange)("Invalid token"));
  } else {
    console.error(gradient(gradients.redOrange)(error.message));
  }
}

// ---------------------------------------------------------------------------
// Format elapsed seconds as HH:MM:SS or MM:SS
// ---------------------------------------------------------------------------
export function formatElapsedTime(timeInSeconds: number): string {
  const hours = Math.floor(timeInSeconds / 3600);
  const minutes = Math.floor((timeInSeconds % 3600) / 60);
  const seconds = Math.floor(timeInSeconds % 60);

  const hoursStr = hours.toString().padStart(2, "0");
  const minutesStr = minutes.toString().padStart(2, "0");
  const secondsStr = seconds.toString().padStart(2, "0");

  if (hours > 0) {
    return `${hoursStr}:${minutesStr}:${secondsStr}`;
  }
  return `${minutesStr}:${secondsStr}`;
}

// ---------------------------------------------------------------------------
// Delete a collection of items with uniform error logging
// ---------------------------------------------------------------------------
export async function bulkDelete<T extends { name?: string; delete: () => Promise<unknown> }>(
  items: Iterable<T>,
  entityLabel: string
): Promise<void> {
  for (const item of items) {
    try {
      await item.delete();
    } catch (error) {
      console.error(`Could not delete ${entityLabel} ${item.name ?? "unknown"}: ${error}`);
    }
  }
}
