import gradient from "gradient-string";
import backup from "../src/index";
import boxen from "boxen";
import { rl, translations } from "../index";
import chalk from "chalk"; 
import { Client } from "discord.js-selfbot-v13";
import { gradients, countChannels, formatElapsedTime } from "./shared";

export function resetMenu(client: Client) {
  creatorname();
  menutext(client);
  choiceinit(client);
}
export function choiceinit(client: Client) {
  rl.question(
    gradient(gradients.purplePink)(t("optionPrompt")),
    async (choice: string) => {
      choice = choice.trim();
      switch (choice) {
        case "":
        case "back":
          resetMenu(client);
          break;
        case "1":
        case "2":
        case "3":
          creatorname();
          await client.guilds.fetch();
          const option = choice === "1" ? "Clonerop2choice" : choice === "2" ? "Clonerop1choice" : "Clonerop3choice";
          configop(client, option);
          break;
        case "6":
          creatorname();
          serverinfo(client);
          break;
        case "7":
          creatorname();
          console.log(
            gradient(["red", "purple"])(
              "Link: https://discord.gg/infinite-community-1014921352500756500"
            )
          );
          awaitenter(client);
          break;
        case "5":
          creatorname();
          infouser(client);
          break;
        case "8":
          creatorname();
          changelang(client);
          break;
        default:
          resetMenu(client);
      }
    }
  );
}

let langat: "pt" | "en" = "pt";

export function setlang(lang: "en" | "pt") {
  langat = lang;
}

export function t(key: string): string {
  return translations[langat][key] || key;
}
export function creatorname() {
  console.clear();
  console.log(
    gradient(gradients.fire)(`
      ▄▄▄██▀▀▀▒█████   ▄▄▄       ▒█████   ██ ▄█▀ ██▀███   ██▓  ██████ ▄▄▄█████▓ ▄▄▄       ███▄    █  ██▓
      ▒██  ▒██▒  ██▒▒████▄    ▒██▒  ██▒ ██▄█▒ ▓██ ▒ ██▒▓██▒▒██    ▒ ▓  ██▒ ▓▒▒████▄     ██ ▀█   █ ▓██▒
      ░██  ▒██░  ██▒▒██  ▀█▄  ▒██░  ██▒▓███▄░ ▓██ ░▄█ ▒▒██▒░ ▓██▄   ▒ ▓██░ ▒░▒██  ▀█▄  ▓██  ▀█ ██▒▒██▒
   ▓██▄██▓ ▒██   ██░░██▄▄▄▄██ ▒██   ██░▓██ █▄ ▒██▀▀█▄  ░██░  ▒   ██▒░ ▓██▓ ░ ░██▄▄▄▄██ ▓██▒  ▐▌██▒░██░
    ▓███▒  ░ ████▓▒░ ▓█   ▓██▒░ ████▓▒░▒██▒ █▄░██▓ ▒██▒░██░▒██████▒▒  ▒██▒ ░  ▓█   ▓██▒▒██░   ▓██░░██░
    ▒▓▒▒░  ░ ▒░▒░▒░  ▒▒   ▓▒█░░ ▒░▒░▒░ ▒ ▒▒ ▓▒░ ▒▓ ░▒▓░░▓  ▒ ▒▓▒ ▒ ░  ▒ ░░    ▒▒   ▓▒█░░ ▒░   ▒ ▒ ░▓
    ▒ ░▒░    ░ ▒ ▒░   ▒   ▒▒ ░  ░ ▒ ▒░ ░ ░▒ ▒░  ░▒ ░ ▒░ ▒ ░░ ░▒  ░ ░    ░      ▒   ▒▒ ░░ ░░   ░ ▒░ ▒ ░
    ░ ░ ░  ░ ░   ▒    ░   ▒   ░ ░ ░   ░ ░░ ░    ░░   ░  ▒ ░░  ░  ░            ░   ▒      ░   ░ ░    ░ 
    `)
  );


}

export function menutext(client: Client) {
  creatorname();
  const goodbyegudog = langat !== "en" ? gradient(gradients.blueInfo)(["[0] Nos despedimos do Gudog com carinho, Adeus gudog\n","[0] Em homenagem ao gudog, Descanse em paz\n","[0] Em memória do Gudog, um administrador que nos deixou. Adeus, amigo\n"][Math.floor(Math.random() * 3)]) : null;
  console.log((goodbyegudog ? goodbyegudog : '') + gradient(gradients.fire)(t("menuText")));
  choiceinit(client);
}


export function infouser(client: Client) {
  creatorname();

  console.log(
    gradient(gradients.fire)(
      t(`Nome da conta: ${client.user.username}\nNome global da conta: ${client.user.globalName
      }\nAvatar ${client.user.avatarURL({
        format: "png",
        dynamic: true,
        size: 1024,
      })}\nBanner: ${client.user.bannerURL({
        format: "png",
        dynamic: true,
      })}\nID: ${client.user.id}\nData de criação da conta: ${client.user.createdAt
      }\nGuildas: ${client.guilds.cache.size} \nNitro?: ${client.user.nitroType
      }\nEmail: ${client.user.emailAddress}\nCelular: ${client.user.phoneNumber
      }\nIdioma: ${client.settings.locale}\nTema: ${client.settings.theme}\nModo desenvolvedor: ${client.settings.developerMode}\nAfk Timeout: ${client.settings.afkTimeout}\nDM Scan Level: ${client.settings.DMScanLevel}\nModo compacto: ${client.settings.compactMode}\nPreview Link: ${client.settings.previewLink}`)
    )
  );
  awaitenter(client);
}

export async function Cloner(
  client: Client,
  configOptions: {
    maxMessagesPerChannel: number;
    jsonSave: boolean;
    jsonBeautify: boolean;
    doNotBackup: string[];
  },
  cloneOption: number,
  createNewServer?: boolean
) {
  let guildId1: string;
  let GUILD_ID: string = '';
  const starttime = process.hrtime();
  let errors = 0;

  const proceedWithCloning = async () => {
    try {
      creatorname();
      await client.guilds.fetch();
      const guild = client.guilds.cache.get(guildId1);
      if (!guild) {
        console.error(gradient(gradients.redDark)(
          t('idservererror')
        ));
        setTimeout(() => {
          resetMenu(client);
        }, 20000);
        return;
      }
      if (createNewServer) {
        /*if (client.guilds.cache.size > 100 || (client.user?.nitroType !== 'NONE' && client.guilds.cache.size <= 200)) {
          console.error(gradient(["red", "darkred"])(t('svrlimitt')));
          setTimeout(() => {
            clearall();
          }, 20000);
          return;
        }*/
        const newGuild = await client.guilds.create(
          'Infinite Community Cloner',
          {
            icon:
              'https://cdn.discordapp.com/attachments/1014927587954393098/1145100637281992784/infinite_logo.png',
          }
        );

        if (!newGuild) {
          console.error(gradient(gradients.redDark)('Aconteceu um erro fatal na criação do servidor, o clonador será reiniciado em 10 segundos'));
          errors++;
          setTimeout(() => {
            resetMenu(client);
          }, 10000);
          return;
        }
        GUILD_ID = newGuild.id;
      }

      const cloner = await backup.create(guild, {
        maxMessagesPerChannel: configOptions.maxMessagesPerChannel,
        jsonSave: configOptions.jsonSave,
        jsonBeautify: configOptions.jsonBeautify,
        doNotBackup: configOptions.doNotBackup,
      });

      if (!cloner) {
        console.error(gradient(gradients.redDark)('Aconteceu um erro fatal na clonagem e o clonador será reiniciado em 10 segundos'));
        errors++;
        setTimeout(() => {
          resetMenu(client);
        }, 10000);
        return;
      }

      const newGuild = client.guilds.cache.get(GUILD_ID);

      if (!newGuild) {
        console.error(gradient(gradients.redDark)(t('invalidid')
        ));
        errors++;
        rl.close();
        return;
      }

      const startime2 = process.hrtime();
      console.log(gradient(gradients.darkBlue)(t('initcloner')));
      const channelCount = countChannels(cloner.channels);

      backup.load(cloner.id, newGuild);
      const tempss = channelCount * 1;
      const temp = tempss * 1000;

      setTimeout(async () => {
        const endtime2 = process.hrtime(startime2);
        const exetimess = endtime2[0] + endtime2[1] / 1e9;
        const Tempo2 = formatElapsedTime(exetimess);

        console.log(gradient(gradients.yellowOrange)(t('msgfinalcloner') + Tempo2));
        console.log(gradient(gradients.yellowOrange)(t('configtime') + Tempo));
        console.log(gradient(gradients.yellowOrange)(t('channelnumber') + clonedall));
        console.log(gradient(gradients.yellowOrange)(t('errorcloning') + errors));

        if (cloneOption === 3) {
          const template = await newGuild.createTemplate(
            `${guild.name}`,
            `By Infinite community (https://discord.gg/infinite-community-1014921352500756500)`
          );
          console.log(gradient(gradients.yellowOrange)(`» Template Url: ${template.url}`));
        }

        awaitenter(client);
      }, temp);

      const clonedall = countChannels(cloner.channels);

      const endtime = process.hrtime(starttime);
      const exetimes = endtime[0] + endtime[1] / 1e9;
      const Tempo = formatElapsedTime(exetimes);
    } catch (error) {
      console.error('Ocorreu um erro específico durante a clonagem: ', error);
      errors++;
      rl.close();
    }
    
  };

  rl.question(gradient(gradients.greenInput)(t('ServerID')), async (guildId: string) => {
    guildId1 = guildId;

    if (!createNewServer) {
      rl.question(gradient(gradients.greenInput)(t('ServerID2')), (destinationId: string) => {
        GUILD_ID = destinationId;
        proceedWithCloning();
      });
    } else {
      proceedWithCloning();
    }
  });
}
export async function serverinfo(client: Client) {
  const fireGrad = gradient(gradients.fire);

  async function fetchGuildData(guildId: string) {
    try {
      const guild = await client.guilds.fetch(guildId);
      const preview = await guild.fetchPreview();
      creatorname();
      const lines = [
        `Nome do servidor: ${preview.name}`,
        `Descrição do servidor: ${preview.description}`,
        `Número de Membros: ${preview.approximateMemberCount}`,
        `Número de Canais: ${preview.approximatePresenceCount}`,
        `Criado em: ${preview.createdAt}`,
        `ID do servidor: ${preview.id}`,
      ];
      if (preview.icon) lines.push(`Ícone do servidor: ${preview.iconURL()}`);
      if (preview.splash) lines.push(`Splash do servidor: ${preview.splashURL()}`);
      if (preview.discoverySplash) lines.push(`Discovery Splash do servidor: ${preview.discoverySplashURL()}`);
      lines.push(
        `Recursos do servidor: ${preview.features.join(", ")}`,
        `Emojis do servidor: ${preview.emojis.size}`,
        `Stickers do servidor: ${preview.stickers.size}`,
      );
      lines.forEach((line) => console.log(fireGrad(line)));
    } catch (error) {
      console.error(fireGrad("Aconteceu um erro:"), error);
    }
    awaitenter(client);
  }
  rl.question(
    gradient(gradients.purplePink)(t('ServerID')),
    (guildId: string) => {
      fetchGuildData(guildId);
    }
  );
}
export const configOptions2: any = {
  ignoreTickets: false,
  Debug: false,
};
export const configOptions: any = {
  maxMessagesPerChannel: 0,
  jsonSave: true,
  jsonBeautify: true,
  doNotBackup: ["bans", "emojis"],
};

async function runCloneByFunction(client: Client, functionName: string) {
  console.clear();
  creatorname();
  switch (functionName) {
    case "Clonerop1choice":
      await Cloner(client, configOptions, 1, true);
      break;
    case "Clonerop2choice":
      await Cloner(client, configOptions, 2, false);
      break;
    case "Clonerop3choice":
      await Cloner(client, configOptions, 3, true);
      break;
    default:
      console.log(gradient(gradients.redDark)(t("returnnull")));
      break;
  }
}

export async function configop(client: Client, functionName: string) {
  creatorname();
  console.log(
    gradient(gradients.purplePink)(t('configcloner'))
  );

  const pp = gradient(gradients.purplePink);

  while (true) {
    const tableContent = `
    ${chalk.red("O:")} ${pp(t("msgcloner"))}
    ${chalk.red("V:")} ${chalk.blue(configOptions.maxMessagesPerChannel)}
    ${chalk.red("O:")} ${pp(t("savejsonconfig"))}
    ${chalk.red("V:")} ${configOptions.jsonSave ? chalk.green(t("yes")) : chalk.red(t("no"))}
    ${chalk.red("O:")} ${pp(t('beautifuljson'))}
    ${chalk.red("V:")} ${configOptions.jsonBeautify ? chalk.green(t("yes")) : chalk.red(t("no"))}
    ${chalk.red("O:")} ${pp(t('noclone'))}
    ${chalk.red("V:")} ${chalk.yellow(configOptions.doNotBackup.join(", "))}
    ${chalk.red("O:")} ${pp(t('ignoretickets'))}
    ${chalk.red("V:")} ${configOptions2.ignoreTickets ? chalk.green(t("yes")) : chalk.red(t("no"))}
    ${chalk.red("O:")} ${pp("Debug?")}
    ${chalk.red("V:")} ${configOptions2.Debug ? chalk.green(t("yes")) : chalk.red(t("no"))}
    `;
    const tableWithBorders = boxen(tableContent, {
      borderStyle: {
        topLeft: "╭",
        topRight: "╮",
        bottomLeft: "╰",
        bottomRight: "╯",
        horizontal: "─",
        vertical: "│",
        top: "─",
        right: "│",
        bottom: "─",
        left: "│",
      },
      padding: 2,
      margin: 2,
      borderColor: "red",
      backgroundColor: "#1A1A1A",
    });

    console.log(tableWithBorders);

    try {
      const choice = await espop(pp(t('option234')));

      if (choice === "1") {
        configOptions.maxMessagesPerChannel = parseInt(
          await espop(pp(t('cloningmessage'))), 10);
        configOptions.jsonSave = await yop(pp(t("savejsoninput")));
        configOptions.jsonBeautify = await yop(pp(t("beautifuljson")));
        configOptions.doNotBackup = (
          await espop(pp(t("noclonerinput")))
        )
          .split(",")
          .map((item) => item.trim());
        const ticketop = await yop(pp(t("ignoreticketsinput")));
        const Debugop = await yop(pp(t("debugoption")));

        if (Debugop) {
          configOptions2.Debug = true;
        }
        if (ticketop) {
          configOptions2.ignoreTickets = true;
        }
        await runCloneByFunction(client, functionName);
        break;
      } else if (choice === "2") {
        await runCloneByFunction(client, functionName);
      } else if (choice === "3") {
        console.clear();
        resetMenu(client);
      } else {
        console.log(gradient(gradients.redDark)(t('undefinedfunc')));
      }
    } catch (error) {
      console.error(
        gradient(gradients.redDark)(
          t('error2'),
          error
        )
      );
      awaitenter(client);
    }
  }
}


async function yop(question: string): Promise<boolean> {
  const answer = await espop(question + gradient(gradients.yellowOrange)(t('yandn')));
  return answer === "1";
}

function espop(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer: string) => {
      resolve(answer.trim());
    });
  });
}


function awaitenter(client: Client) {
  rl.question(
    gradient(gradients.purplePink)(t('awaitenter')),
    () => {
      resetMenu(client);
    }
  );
}
function changelang(client: Client) {
  if (langat === "pt") {
    setlang("en");
    langat = "en";
  } else {
    setlang("pt");
    langat = "pt";
  }
  resetMenu(client);
}
