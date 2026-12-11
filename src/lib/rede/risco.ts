/**
 * Classificador de risco de comandos (switch, Linux e SQL): diz se um comando
 * só consulta, altera, é perigoso ou é crítico, e por quê.
 *
 * Adaptado de NetAdminDesk (MIT, © 2026 uproxe) — ver THIRD_PARTY_NOTICES.md.
 * É heurística, não garantia: a pessoa sempre vê o comando final antes de
 * executar. Roda só no servidor, sem enviar este código ao navegador.
 */

/** Valores em inglês de propósito: são gravados no banco. */
export type NivelDeRisco = "info" | "change" | "danger" | "critical";

export const ORDEM_DO_RISCO: NivelDeRisco[] = ["info", "change", "danger", "critical"];

export const ROTULO_DO_RISCO: Record<NivelDeRisco, string> = {
  info: "Consulta",
  change: "Alteração",
  danger: "Perigoso",
  critical: "Crítico",
};

export const DICA_DO_RISCO: Record<NivelDeRisco, string> = {
  info: "O comando só mostra informação.",
  change: "O comando altera o estado ou a configuração.",
  danger: "O comando pode interromper um serviço ou uma porta, ou apagar dados.",
  critical: "O comando pode destruir dados ou deixar o equipamento fora de operação.",
};

export function maiorRisco(a: NivelDeRisco, b: NivelDeRisco): NivelDeRisco {
  return ORDEM_DO_RISCO.indexOf(a) >= ORDEM_DO_RISCO.indexOf(b) ? a : b;
}

export function riscoPeloMenos(nivel: NivelDeRisco, minimo: NivelDeRisco): boolean {
  return ORDEM_DO_RISCO.indexOf(nivel) >= ORDEM_DO_RISCO.indexOf(minimo);
}

export interface ResultadoDeRisco {
  nivel: NivelDeRisco;
  motivos: string[];
}

export type TipoDeComando = "switch" | "linux" | "sql";

type Regra = [RegExp, NivelDeRisco, string];

// ---------- Switches (sintaxe parecida com a da Cisco) ----------
// A primeira regra que casar decide; a ordem importa.
const REGRAS_SWITCH: Regra[] = [
  [/^(show|sh|display|dir|ping|traceroute|terminal|more|who|history|no page|page)\b/, "info", "consulta"],
  [/^(end|exit|quit|logout)$/, "info", "sai do modo atual"],
  [/^(write erase|erase (startup-config|nvram:|flash:)|delete (\/force )?flash:|format\b)/, "critical", "apaga a configuração ou o sistema de arquivos"],
  [/^copy\s+tftp\S*\s+.*\b(image|flash:\S*\.bin)\b|^copy\s+\S+\s+image\b|^boot system\b|\bimage\s*$/, "critical", "atualiza ou troca o firmware"],
  [/^reload\s+cancel\b/, "change", "cancela o reinício agendado"],
  [/^(reload|reboot|restart reboot|restart switch|boot)\b/, "danger", "reinicia o equipamento"],
  [/^default interface\b/, "danger", "zera a configuração da porta"],
  [/^no vlan\b|^delete vlan|^destroy vlan|^no\s+vlan\s+\d+\s+(tagged|untagged)/, "danger", "remove a VLAN ou tira a VLAN da porta"],
  [/^vtp mode\b/, "danger", "muda o modo VTP"],
  [/^no shutdown$/, "change", "liga a interface"],
  [/^test cable/, "change", "testa o cabo (o link pode cair por instantes)"],
  [/^(shutdown|disable)$|^interface\s+\S+\s+disable\b|^disable\s+(switch\s+)?port/, "danger", "desliga a interface"],
  [/^no ip address\b|^ip address\b|^ip address dhcp\b/, "danger", "muda o IP da interface (pode perder o acesso de gerência)"],
  [/management\s+vlan|^ip default-gateway\b|management access-list/, "danger", "muda os parâmetros de gerência"],
  [/^(no\s+)?ip access-group\b/, "danger", "aplica ou retira ACL da interface"],
  [/^no ip access-list\b|^no access-list\b/, "danger", "apaga a ACL"],
  [/^no \d+\s*$|^no \(/, "danger", "apaga uma linha da ACL"],
  [/^\d+\s+(permit|deny)\b|^(permit|deny)\b|^ip access-list\b|^access-list\b/, "change", "altera a ACL"],
  [/^(no\s+)?object-group\b|^(no\s+)?host\s+\d/, "change", "altera object-group"],
  [/switchport trunk allowed vlan remove|switchport trunk allowed vlan none/, "danger", "tira VLAN da porta trunk"],
  [/switchport trunk allowed vlan(?!\s+(add|except|remove))\s+\S/, "danger", "substitui a lista de VLANs do trunk (sem \"add\"): as VLANs atuais saem da porta"],
  [/^no switchport\b|^switchport mode\b/, "danger", "muda o modo da porta"],
  [/^(no\s+)?ip route\b|^router\s+\w+|^(no\s+)?network\s+\d/, "danger", "altera o roteamento"],
  [/^(no\s+)?spanning-tree\b/, "danger", "altera o STP (spanning-tree)"],
  [/^(no\s+)?username\b|^passwords?\b|^enable (secret|password)\b|^security-manage\b|^(no\s+)?ip ssh\b|^crypto\b/, "change", "altera contas de acesso ou segurança"],
  [/^delete\b/, "danger", "apaga"],
  [/^clear\b/, "change", "zera contadores ou tabelas"],
  [/^(conf t|conf|configure( terminal)?)\b/, "change", "entra no modo de configuração"],
  [/^(write( memory)?|wr|whrite memory|copy running-config startup-config|create config=)/, "change", "grava a configuração"],
  [/^copy\b|^upload\b|^download\b/, "change", "copia arquivos ou configuração"],
  [/^(no\s+)?(sntp|ntp|clock|logging|snmp-server|hostname|banner|lldp|cdp|macro|vlan|interface|int|name|description|power inline|switchport|channel-group|speed|duplex|mtu|ip|set|create|add|enable|vtp|end|exit)\b/, "change", "altera a configuração"],
  [/^vlan\s+\d+\s+(tagged|untagged|name)\b/, "change", "altera a VLAN"],
  [/^no\s/, "change", "remove ou desfaz uma configuração"],
];

// ---------- Linux ----------
// O comando é dividido em segmentos (pipe, ;, &&, ||, substituições) respeitando
// as aspas; em cada segmento se acha o executável e os argumentos dele.

interface Segmento {
  /** Texto do segmento como veio. */
  texto: string;
  /** Texto sem o conteúdo das aspas (para achar redirecionamentos). */
  nu: string;
}

function dividirSegmentos(linha: string): Segmento[] {
  const segs: Segmento[] = [];
  let texto = "";
  let nu = "";
  let q: '"' | "'" | null = null;
  const fechar = () => {
    if (texto.trim()) segs.push({ texto: texto.trim(), nu: nu.trim() });
    texto = "";
    nu = "";
  };
  for (let i = 0; i < linha.length; i++) {
    const ch = linha[i];
    if (q) {
      texto += ch;
      if (ch === q) {
        q = null;
        nu += ch;
      } else if (ch === "\\" && q === '"' && i + 1 < linha.length) {
        texto += linha[++i];
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      q = ch;
      texto += ch;
      nu += ch;
      continue;
    }
    if (ch === "\\" && i + 1 < linha.length) {
      texto += ch + linha[i + 1];
      nu += ch + linha[i + 1];
      i++;
      continue;
    }
    const dois = linha.slice(i, i + 2);
    if (dois === "&&" || dois === "||") {
      fechar();
      i++;
      continue;
    }
    if (ch === "&" && (linha[i + 1] === ">" || linha[i - 1] === ">")) {
      texto += ch;
      nu += ch;
      continue;
    }
    if (ch === "|" || ch === ";" || ch === "&" || ch === "\n" || ch === "`" || ch === "(" || ch === ")" || ch === "{" || ch === "}") {
      // $( … ) e ( … ) viram segmentos próprios
      if (ch === "(" && texto.endsWith("$")) {
        texto = texto.slice(0, -1);
        nu = nu.slice(0, -1);
      }
      fechar();
      continue;
    }
    texto += ch;
    nu += ch;
  }
  fechar();
  return segs;
}

const PREFIXOS = new Set(["sudo", "doas", "env", "nohup", "time", "exec", "command", "builtin", "then", "do", "else", "elif", "!", "nice", "ionice", "timeout", "xargs", "watch", "stdbuf", "chrt", "taskset"]);
const OPCOES_COM_ARGUMENTO: Record<string, string[]> = {
  sudo: ["-u", "-g", "-C", "-D", "-h", "-p", "-r", "-t", "-U"],
  nice: ["-n"],
  ionice: ["-c", "-n", "-p"],
  timeout: ["-s", "-k", "--signal", "--kill-after"],
  xargs: ["-n", "-P", "-I", "-L", "-d", "-s", "-E", "-a"],
  watch: ["-n", "--interval", "-d"],
  chrt: [],
  taskset: [],
};

function palavras(s: string): string[] {
  return s.match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
}

/** Devolve o comando e os argumentos do segmento, sem os prefixos (sudo, nohup, env…). */
function lerSegmento(seg: Segmento): { cmd: string; args: string[]; textoArgs: string } {
  const w = palavras(seg.texto);
  let i = 0;
  while (i < w.length) {
    const t = w[i];
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t)) {
      i++;
      continue;
    }
    if (PREFIXOS.has(t)) {
      const comArg = OPCOES_COM_ARGUMENTO[t] ?? [];
      i++;
      while (i < w.length && w[i].startsWith("-")) {
        if (comArg.includes(w[i])) i++;
        i++;
      }
      if (t === "timeout" && i < w.length && /^\d/.test(w[i])) i++;
      if ((t === "nice" || t === "ionice") && i < w.length && /^-?\d+$/.test(w[i])) i++;
      continue;
    }
    break;
  }
  const cmd = (w[i] ?? "").replace(/^.*\//, "").replace(/^["']|["']$/g, "");
  const args = w.slice(i + 1);
  return { cmd, args, textoArgs: args.join(" ") };
}

type Achado = { nivel: NivelDeRisco; motivo: string };

function temOpcao(args: string[], curta: string, longa?: string): boolean {
  return args.some((a) => (a.startsWith("-") && !a.startsWith("--") && a.slice(1).includes(curta)) || (longa ? a === longa || a.startsWith(`${longa}=`) : false));
}

const EDITORES = new Set(["nano", "vi", "vim", "nvim", "mcedit", "emacs", "ed", "joe", "micro"]);

function classificarSegmento(seg: Segmento): Achado[] {
  const { cmd, args, textoArgs } = lerSegmento(seg);
  const achados: Achado[] = [];
  const h = (nivel: NivelDeRisco, motivo: string) => achados.push({ nivel, motivo });
  const sub = args.find((a) => !a.startsWith("-")) ?? "";
  const mexeNoSsh = /sshd_config|\/etc\/ssh\//.test(textoArgs);

  switch (cmd) {
    case "rm": {
      const rec = temOpcao(args, "r") || temOpcao(args, "R") || args.includes("--recursive");
      if (rec && args.some((a) => /^["']?\/\*?["']?$/.test(a) || a === "--no-preserve-root")) h("critical", "apaga recursivamente a raiz do sistema de arquivos");
      else if (rec) h("danger", "apaga recursivamente");
      else h("danger", "apaga arquivos");
      break;
    }
    case "shred":
    case "wipefs":
      h("critical", "destrói dados sem volta");
      break;
    case "dd":
      if (/\bof=\/dev\//.test(textoArgs)) h("critical", "grava direto no dispositivo");
      else h("change", "cópia byte a byte");
      break;
    case "fdisk":
    case "gdisk":
    case "sgdisk":
    case "parted":
    case "sfdisk":
    case "cfdisk":
      if (/(^|\s)(-l|--list|print|-p)(\s|$)/.test(textoArgs) || (cmd === "sgdisk" && /(^|\s)-p(\s|$)/.test(textoArgs))) h("info", "consulta a tabela de partições");
      else h("critical", "altera a tabela de partições");
      break;
    case "lvremove":
    case "vgremove":
    case "pvremove":
      h("critical", "apaga volumes LVM");
      break;
    case "lvreduce":
      h("danger", "reduz volume LVM (pode perder dados)");
      break;
    case "lvextend":
    case "lvcreate":
    case "lvresize":
    case "vgextend":
    case "pvcreate":
    case "vgcreate":
    case "resize2fs":
    case "xfs_growfs":
    case "growpart":
      h("change", "altera volumes ou partições");
      break;
    case "mdadm":
      if (/--(stop|remove|fail|zero-superblock)\b|(^|\s)-[SrfR]\b/.test(textoArgs)) h("critical", "para ou desmonta o RAID");
      else if (/--(add|create|grow|assemble)\b/.test(textoArgs)) h("change", "altera o RAID");
      break;
    case "reboot":
    case "shutdown":
    case "poweroff":
    case "halt":
      h("danger", "reinicia ou desliga o servidor");
      break;
    case "init":
    case "telinit":
      if (/^[06]$/.test(sub)) h("danger", "reinicia ou desliga o servidor");
      break;
    case "systemctl": {
      const s2 = sub;
      if (/^(reboot|poweroff|halt|kexec|emergency|rescue|suspend|hibernate)$/.test(s2)) h("danger", "reinicia ou desliga o servidor");
      else if (/^(stop|disable|mask|kill|isolate)$/.test(s2)) h("danger", "para ou desativa o serviço");
      else if (/^(restart|try-restart|reload-or-restart|condrestart|force-reload)$/.test(s2)) h("danger", "reinicia o serviço (fica fora do ar por instantes)");
      else if (/^(start|enable|reload|daemon-reload|daemon-reexec|unmask|set-default|edit|preset|reset-failed|revert|set-property|link)$/.test(s2)) h("change", "muda o estado do serviço");
      break;
    }
    case "service":
      if (/\b(stop|restart|force-reload)\b/.test(textoArgs)) h("danger", "para ou reinicia o serviço");
      else if (/\b(start|reload)\b/.test(textoArgs)) h("change", "muda o estado do serviço");
      break;
    case "kill":
    case "pkill":
    case "killall":
      h("danger", "encerra processos");
      break;
    case "userdel":
    case "deluser":
    case "groupdel":
    case "delgroup":
      h("danger", "apaga usuário ou grupo");
      break;
    case "apt":
    case "apt-get":
    case "aptitude":
      if (/^(purge|remove|autoremove|full-upgrade|dist-upgrade)$/.test(sub)) h("danger", "remove pacotes ou troca pacotes em massa");
      else if (/^(install|upgrade|update|reinstall|clean|autoclean)$/.test(sub) || temOpcao(args, "f")) {
        if (!(sub === "upgrade" && (temOpcao(args, "s") || args.includes("--simulate") || args.includes("--dry-run")))) h("change", "instala ou atualiza pacotes");
      }
      break;
    case "dpkg":
      if (/(^|\s)(-r|-P|--remove|--purge)\b/.test(textoArgs)) h("danger", "remove pacotes");
      else if (/(^|\s)(-i|--install|--configure|--unpack)\b/.test(textoArgs)) h("change", "instala pacotes");
      break;
    case "apt-mark":
    case "dpkg-reconfigure":
    case "unattended-upgrade":
    case "unattended-upgrades":
      if (!/--dry-run|showhold|showmanual|showauto/.test(textoArgs)) h("change", "altera configurações de pacotes");
      break;
    case "iptables":
    case "ip6tables":
    case "iptables-nft":
    case "ebtables":
    case "arptables":
      if (/(^|\s)-(F|X|D|P|Z|R|A|I|N|E)\b|--(flush|delete|policy|append|insert|replace)\b/.test(textoArgs)) h("danger", "altera regras do firewall");
      break;
    case "iptables-restore":
    case "ip6tables-restore":
    case "netfilter-persistent":
      if (cmd !== "netfilter-persistent" || /\b(reload|start|flush|restart)\b/.test(textoArgs)) h("danger", "carrega regras do firewall");
      break;
    case "nft":
      if (/(^|\s)-c\b/.test(textoArgs)) h("info", "verifica o arquivo de regras");
      else if (/\b(flush|delete|add|insert|create|replace|destroy|reset)\b|(^|\s)-f\b/.test(textoArgs)) h("danger", "altera regras do firewall");
      break;
    case "ufw":
      if (/^(allow|deny|reject|limit|delete|enable|disable|reset|default|insert|route|prepend)$/.test(sub)) h("danger", "altera regras do firewall");
      break;
    case "firewall-cmd":
      if (/--(add|remove|set|reload|panic|complete-reload)/.test(textoArgs)) h("danger", "altera regras do firewall");
      break;
    case "ip": {
      const t = textoArgs;
      if (/\blink\s+set\s+\S+.*\bdown\b|\b(addr|address|a)\s+(del|delete|flush)\b|\b(route|r)\s+(del|delete|flush|replace|change)\b|\brule\s+del/.test(t)) h("danger", "altera a rede (pode perder o acesso)");
      else if (/\b(addr|address|a|route|r|link|rule|neigh|neighbour|n)\s+(add|set|change|replace|flush|append)\b/.test(t)) h("change", "altera as configurações de rede");
      break;
    }
    case "ifdown":
      h("danger", "desliga a interface de rede");
      break;
    case "ifup":
    case "dhclient":
      if (cmd === "dhclient" && temOpcao(args, "r")) h("danger", "libera o endereço DHCP (pode perder o acesso)");
      else h("change", "altera as configurações de rede");
      break;
    case "nmcli":
      if (/\b(down|delete|modify|disconnect|off)\b/.test(textoArgs)) h("danger", "altera a rede (pode perder o acesso)");
      else if (/\b(up|add|reload|connect|on)\b/.test(textoArgs)) h("change", "altera as configurações de rede");
      break;
    case "netplan":
      if (sub === "apply") h("danger", "aplica a configuração de rede sem reversão automática");
      else if (/^(try|generate|set)$/.test(sub)) h("change", "altera a configuração de rede");
      break;
    case "networkctl":
      if (/\b(down|delete|reload|reconfigure|renew|up|forcerenew)\b/.test(textoArgs)) h("change", "altera as configurações de rede");
      break;
    case "umount":
    case "swapoff":
      h("danger", "desmonta sistema de arquivos ou desliga o swap");
      break;
    case "mount":
      if (args.some((a) => /^(\/dev\/|UUID=|LABEL=|\/\/|[\w.-]+:\/)/.test(a)) || temOpcao(args, "a") || /remount/.test(textoArgs)) h("change", "monta sistema de arquivos");
      break;
    case "swapon":
      if (args.some((a) => a.startsWith("/")) || temOpcao(args, "a")) h("change", "liga o swap");
      break;
    case "mkswap":
    case "fallocate":
    case "truncate":
      h("change", "cria ou altera arquivo");
      break;
    case "chmod":
    case "chown":
    case "chgrp":
      if (temOpcao(args, "R") || args.includes("--recursive")) h("danger", "muda permissões ou dono recursivamente");
      else h("change", "muda permissões ou dono");
      break;
    case "setfacl":
    case "chattr":
      h("change", "altera atributos ou ACL do arquivo");
      break;
    case "cp":
    case "mv":
    case "mkdir":
    case "touch":
    case "ln":
    case "rsync":
    case "install":
    case "rename":
    case "rmdir":
    case "scp":
    case "unzip":
    case "zip":
    case "iconv":
      if (cmd === "rsync" && /--delete/.test(textoArgs) && !temOpcao(args, "n") && !args.includes("--dry-run")) h("danger", "sincroniza apagando arquivos no destino");
      else if (cmd === "rsync" && (temOpcao(args, "n") || args.includes("--dry-run"))) h("info", "simulação (dry-run)");
      else if (cmd !== "iconv") h("change", "altera arquivos");
      break;
    case "tar":
      if (/(^|\s)-?[a-zA-Z]*[xc][a-zA-Z]*(\s|$)|--(extract|create|get)\b/.test(textoArgs) && !/(^|\s)-?[a-zA-Z]*t[a-zA-Z]*(\s|$)/.test(textoArgs.split(" ")[0] ?? "")) h("change", "cria ou extrai arquivo compactado");
      break;
    case "gzip":
    case "gunzip":
    case "xz":
    case "unxz":
    case "bzip2":
    case "zstd":
      if (!/(^|\s)-[a-zA-Z]*[tlc]/.test(textoArgs)) h("change", "compacta ou descompacta arquivos");
      break;
    case "sed":
      if (/(^|\s)(-i\S*|--in-place\S*)(\s|$)/.test(textoArgs)) h(mexeNoSsh ? "danger" : "change", mexeNoSsh ? "altera a configuração do SSH (pode perder o acesso)" : "altera o arquivo no lugar");
      break;
    case "tee":
      h(mexeNoSsh || /\/(etc|boot)\//.test(textoArgs) ? "danger" : "change", "grava em arquivo");
      break;
    case "crontab":
      if (temOpcao(args, "r")) h("danger", "apaga o crontab");
      else if (temOpcao(args, "e") || args.some((a) => !a.startsWith("-"))) h("change", "altera tarefas do cron");
      break;
    case "at":
    case "batch":
    case "systemd-run":
      if (!/^(-l|-c)$/.test(args[0] ?? "")) h("change", "agenda execução");
      break;
    case "atrm":
      h("change", "apaga tarefa do at");
      break;
    case "hostnamectl":
    case "timedatectl":
    case "localectl":
      if (/^set-/.test(sub)) h("change", "altera configurações do sistema");
      break;
    case "sysctl":
      if (temOpcao(args, "w") || temOpcao(args, "p") || /--system|--load/.test(textoArgs) || args.some((a) => /=/.test(a))) h("change", "altera parâmetros do kernel");
      break;
    case "modprobe":
    case "rmmod":
    case "insmod":
      h("change", "carrega ou descarrega módulos do kernel");
      break;
    case "passwd":
      if (!/(^|\s)-S\b/.test(textoArgs)) h("change", "altera senha ou conta");
      break;
    case "usermod":
    case "chpasswd":
    case "gpasswd":
    case "useradd":
    case "adduser":
    case "groupadd":
    case "addgroup":
    case "groupmod":
      h("change", "altera contas de usuário");
      break;
    case "chage":
      if (!temOpcao(args, "l")) h("change", "altera a validade da senha");
      break;
    case "visudo":
      if (!temOpcao(args, "c")) h("change", "altera as regras do sudo");
      break;
    case "docker":
    case "podman": {
      const t = textoArgs;
      if (/^(rm|rmi|kill|stop)\b|\b(system|image|container|volume|network|builder)\s+(prune|rm)\b|\bcompose\s+(down|rm|kill|stop)\b/.test(t)) h("danger", "remove ou para contêineres ou dados");
      else if (/^(run|start|restart|pull|build|exec|create|update|cp|commit|tag|push|load|import)\b|\bcompose\s+(up|pull|restart|start|build|exec|run)\b|\bimage\s+prune\b/.test(t)) h("change", "inicia ou altera contêineres");
      break;
    }
    case "certbot":
      if (/^(renew|certonly|delete|revoke|run|install)$/.test(sub) && !/--dry-run/.test(textoArgs)) h("change", "emite ou altera certificados");
      break;
    case "rndc":
    case "exportfs":
    case "logrotate":
    case "chronyc":
    case "fail2ban-client":
    case "a2ensite":
    case "a2dissite":
    case "a2enmod":
    case "a2dismod":
    case "updatedb":
    case "ssh-copy-id":
    case "ssh-add":
    case "journalctl":
    case "resolvectl":
    case "smartctl":
      if (cmd === "journalctl" && !/--(vacuum|rotate|flush)/.test(textoArgs)) break;
      if (cmd === "resolvectl" && !/(flush-caches|dns|domain|revert|reset)/.test(sub)) break;
      if (cmd === "smartctl" && !temOpcao(args, "t")) break;
      if (cmd === "logrotate" && temOpcao(args, "d")) break;
      if (cmd === "chronyc" && !/^(makestep|burst|settime|add|delete)/.test(sub)) break;
      if (cmd === "fail2ban-client" && !/\b(set|reload|start|stop|unban)\b/.test(textoArgs)) break;
      if (cmd === "exportfs" && !temOpcao(args, "r") && !temOpcao(args, "a") && !temOpcao(args, "u")) break;
      if (cmd === "ssh-add" && temOpcao(args, "l")) break;
      h("change", "altera o estado ou a configuração do serviço");
      break;
    case "mkfs":
    case "mke2fs":
      h("critical", "cria sistema de arquivos (os dados serão destruídos)");
      break;
    default:
      if (/^mkfs\./.test(cmd)) h("critical", "cria sistema de arquivos (os dados serão destruídos)");
      else if (EDITORES.has(cmd)) h(mexeNoSsh ? "danger" : "change", mexeNoSsh ? "altera a configuração do SSH (pode perder o acesso)" : "edita arquivo");
      else if (cmd === "find" && /\s-delete\b|-exec\s+rm\b|-execdir\s+rm\b/.test(` ${textoArgs}`)) h("danger", "apaga os arquivos encontrados");
      else if ((cmd === "bash" || cmd === "sh" || cmd === "su" || cmd === "ssh") && /(^|\s)-c\s|ssh/.test(`${cmd} ${textoArgs}`)) {
        // comando aninhado entre aspas
        const dentro = /(["'])(.+)\1\s*$/.exec(textoArgs)?.[2];
        if (dentro) for (const sub2 of dividirSegmentos(dentro)) achados.push(...classificarSegmento(sub2));
      }
  }

  // Redirecionamento de saída (fora das aspas)
  const redir = /(^|[^0-9&>])>{1,2}\s*([^\s&|;]+)/g;
  let m: RegExpExecArray | null;
  while ((m = redir.exec(seg.nu))) {
    const alvo = m[2];
    if (/^\/dev\/(null|stdout|stderr|tty)$/.test(alvo)) continue;
    if (/^\/dev\/(sd|nvme|vd|hd|xvd|mmcblk)/.test(alvo)) h("critical", "grava direto no disco");
    else if (/^\/(etc|boot|usr|var\/lib)\//.test(alvo)) h("danger", "sobrescreve arquivo do sistema");
    else h("change", "grava a saída em arquivo");
  }
  return achados;
}

/** Utilitários de banco na linha de comando: carga de dumps e scripts, criação e remoção de bancos. */
const REGRAS_BANCO_NO_SHELL: Regra[] = [
  [/\b(dropdb|dropuser)\b/, "critical", "apaga banco ou usuário do banco"],
  [/\|\s*(sudo\s+(-u\s+\S+\s+)?)?(mysql|mariadb|psql)\b|\b(mysql|mariadb|psql)\b[^|<>]*\s<(?![>=])\s*\S|\bpg_restore\b[^|]*\s-d\b|\bpsql\b[^|]*\s-f\s/, "danger", "carrega dump ou script no banco (pode sobrescrever dados)"],
  [/\bpg_ctlcluster\b.*\b(restart|stop)\b/, "danger", "reinicia ou para o cluster PostgreSQL"],
  [/\bmysqlcheck\b.*(--auto-repair|--repair|\s-r\b)/, "danger", "repara tabelas automaticamente"],
  [/\b(createdb|createuser|mysql_secure_installation|mariadb-secure-installation|mariadb-upgrade|mysql_upgrade|vacuumdb|reindexdb)\b/, "change", "altera o banco ou a configuração dele"],
];

function classificarLinhaLinux(linha: string): ResultadoDeRisco {
  let nivel: NivelDeRisco = "info";
  const motivos: string[] = [];
  const somar = (nv: NivelDeRisco, motivo: string) => {
    if (ORDEM_DO_RISCO.indexOf(nv) > ORDEM_DO_RISCO.indexOf(nivel)) {
      nivel = nv;
      motivos.length = 0;
      motivos.push(motivo);
    } else if (nv === nivel && nv !== "info" && !motivos.includes(motivo)) motivos.push(motivo);
  };
  if (/:\(\)\s*\{\s*:\|:&\s*\};:/.test(linha)) somar("critical", "fork bomb (derruba o servidor)");
  const semAspas = linha.replace(/"[^"]*"|'[^']*'/g, '""');
  for (const [re, nv, motivo] of REGRAS_BANCO_NO_SHELL) if (re.test(semAspas)) somar(nv, motivo);
  if (/\b(DROP\s+(DATABASE|TABLE|SCHEMA)|TRUNCATE\s+(TABLE\s+)?\w)/i.test(linha)) somar("critical", "apaga dados no banco");
  else if (/\b(DELETE\s+FROM|UPDATE\s+\w+\s+SET|ALTER\s+TABLE|INSERT\s+INTO|GRANT|REVOKE|CREATE\s+(DATABASE|TABLE|USER))\b/i.test(linha)) somar("change", "altera dados no banco");
  for (const seg of dividirSegmentos(linha)) {
    for (const a of classificarSegmento(seg)) somar(a.nivel, a.motivo);
  }
  return { nivel, motivos };
}

/** Tira o prompt do equipamento ou do shell colado junto com o comando. */
function tirarPrompt(linha: string): string {
  return linha
    .replace(/^\s*(SecOff|Manager|Operator|User)\s+[^>]*>\s*/i, "")
    .replace(/^\s*[A-Za-z0-9_.\-]*\([\w\-]+\)#?\s*/, "")
    .replace(/^\s*(\[[^\]]*\]\s*)?[A-Za-z0-9_.\-]+@[A-Za-z0-9_.\-]+[#>]\s*/, "")
    .replace(/^\s*[A-Za-z0-9_.\-]+[#>]\s+/, "")
    .replace(/^\s*#\s*/, "")
    .trim();
}

/** Parece comando de shell (clientes de banco, utilitários), e não consulta SQL. */
const INICIO_DE_SHELL = /^(sudo|mysql|mariadb|mysqladmin|mysqldump|mariadb-dump|mysqlcheck|mysql_secure_installation|mariadb-secure-installation|psql|pg_\w+|createdb|dropdb|createuser|dropuser|vacuumdb|reindexdb|systemctl|journalctl|service|tail|cat|less|grep|ls|du|df|cd|gzip|gunzip|zcat|cp|mv|chown|chmod|find|ss|netstat|nano|vim?|apt|export|PGPASSWORD=|runuser|su)\b/i;

const REGRAS_SQL: Regra[] = [
  [/^drop\s+(database|schema)\b/i, "critical", "apaga o banco de dados inteiro"],
  [/^drop\s+(table|user|role|owned)\b/i, "critical", "apaga tabela ou usuário"],
  [/^truncate\b/i, "critical", "esvazia a tabela sem possibilidade de desfazer"],
  [/^delete\s+from\s+[\w."`]+\s*;?\s*$/i, "critical", "DELETE sem WHERE apaga todas as linhas"],
  [/^update\s+[\w."`]+\s+set\b(?![\s\S]*\bwhere\b)/i, "critical", "UPDATE sem WHERE altera todas as linhas"],
  [/^(reset\s+(master|binary\s+logs)|purge\s+(binary|master)\s+logs)\b/i, "critical", "apaga os logs binários (afeta replicação e recuperação)"],
  [/^delete\b/i, "danger", "apaga linhas"],
  [/^update\b/i, "danger", "altera linhas"],
  [/^drop\b/i, "danger", "apaga objeto do banco"],
  [/^alter\s+table\b[\s\S]*\bdrop\b/i, "danger", "apaga coluna ou restrição"],
  [/^(revoke)\b/i, "danger", "revoga permissões"],
  [/^(kill|select\s+pg_(terminate|cancel)_backend)\b/i, "danger", "encerra à força consulta ou conexão"],
  [/^(stop|start)\s+(slave|replica)\b|^change\s+(master|replication\s+source)\b/i, "danger", "controla a replicação"],
  [/^flush\s+tables\s+with\s+read\s+lock\b/i, "danger", "bloqueia a escrita em todas as tabelas"],
  [/^vacuum\s+(\(.*\bfull\b.*\)|full)\b/i, "danger", "VACUUM FULL trava a tabela enquanto roda"],
  [/^(repair|optimize)\s+table\b/i, "danger", "reconstrói a tabela e pode travá-la"],
  [/^set\s+(global|persist)\b|^alter\s+system\b/i, "danger", "altera configurações do servidor"],
  [/^select\b[\s\S]*\binto\s+(outfile|dumpfile)\b/i, "change", "grava o resultado em arquivo no servidor"],
  [/^select\s+(pg_reload_conf|set_config|pg_rotate_logfile|pg_switch_wal)\s*\(/i, "change", "altera o funcionamento do servidor"],
  [/^(select|show|describe|desc|explain(?!\s+analyze)|with|table|values|help|status|check(sum)?\s+table)\b/i, "info", "consulta"],
  [/^(use|set\s+(session\s+)?(search_path|names|role)|begin|start\s+transaction|commit|rollback|savepoint|release)\b/i, "info", "troca de banco ou controle de transação"],
  [/^(create|insert|grant|alter|rename|comment|analyze|vacuum|reindex|cluster|refresh|flush|set|copy|load\s+data|lock|unlock|call|do|prepare|execute|deallocate|checkpoint|install|uninstall|import)\b/i, "change", "altera dados ou estrutura"],
  [/^explain\s+analyze\b/i, "change", "EXPLAIN ANALYZE executa a consulta de verdade"],
];

/** Classifica uma instrução SQL ou um comando interno do psql. */
function classificarInstrucaoSql(st: string): ResultadoDeRisco {
  const s = st.trim().replace(/\\G\s*$/, "").replace(/^(mysql>|mariadb\b[^>]*>|[\w-]+=?[#>])\s*/i, "");
  if (!s) return { nivel: "info", motivos: [] };
  if (s.startsWith("\\")) {
    if (/^\\(i|ir|include)\b/.test(s)) return { nivel: "change", motivos: ["executa script SQL de arquivo"] };
    if (/^\\password\b/.test(s)) return { nivel: "change", motivos: ["troca a senha do usuário"] };
    if (/^\\copy\b[\s\S]*\bfrom\b/i.test(s)) return { nivel: "change", motivos: ["carrega dados na tabela"] };
    if (/^\\!/.test(s)) return classificarLinhaLinux(s.slice(2).trim());
    return { nivel: "info", motivos: ["comando interno do psql"] };
  }
  // EXPLAIN ANALYZE executa a consulta interna: avalia-se a consulta
  const ea = /^explain\s+analyze\s+([\s\S]+)$/i.exec(s);
  if (ea) {
    const dentro = classificarInstrucaoSql(ea[1]);
    return dentro.nivel === "info" ? { nivel: "info", motivos: ["mostra o plano de execução"] } : { nivel: dentro.nivel, motivos: ["EXPLAIN ANALYZE executa a consulta de verdade", ...dentro.motivos] };
  }
  for (const [re, nivel, motivo] of REGRAS_SQL) if (re.test(s)) return { nivel, motivos: [motivo] };
  return { nivel: "change", motivos: ["instrução desconhecida: tratada como alteração"] };
}

/** Linha de SQL: comando de shell (mysql, psql, pg_dump…) ou instruções SQL separadas por ";". */
function classificarLinhaSql(linha: string): ResultadoDeRisco {
  const l = linha.trim();
  if (!l || l.startsWith("--") || l.startsWith("#")) return { nivel: "info", motivos: [] };
  if (INICIO_DE_SHELL.test(l)) return classificarLinhaLinux(l);
  let nivel: NivelDeRisco = "info";
  const motivos: string[] = [];
  for (const st of l.split(/;(?=(?:[^'"]*['"][^'"]*['"])*[^'"]*$)/)) {
    const r = classificarInstrucaoSql(st);
    if (ORDEM_DO_RISCO.indexOf(r.nivel) > ORDEM_DO_RISCO.indexOf(nivel)) {
      nivel = r.nivel;
      motivos.length = 0;
    }
    if (r.nivel === nivel) for (const x of r.motivos) if (!motivos.includes(x)) motivos.push(x);
  }
  return { nivel, motivos };
}

/**
 * Classifica uma linha. `plataforma` fica reservada para regras por fabricante;
 * hoje nenhuma regra depende dela (as do UserGate saíram no porte).
 */
export function classificarLinha(linha: string, tipo: TipoDeComando, _plataforma?: string): ResultadoDeRisco {
  if (tipo === "sql") return classificarLinhaSql(linha);
  if (tipo === "switch") {
    const l = tirarPrompt(linha).toLowerCase();
    if (!l) return { nivel: "info", motivos: [] };
    for (const [re, nivel, motivo] of REGRAS_SWITCH) {
      if (re.test(l)) return { nivel, motivos: [motivo] };
    }
    return { nivel: "change", motivos: ["comando desconhecido: tratado como alteração"] };
  }
  const l = linha.trim();
  if (!l || l.startsWith("#")) return { nivel: "info", motivos: [] };
  return classificarLinhaLinux(l);
}

/** SQL: uma instrução pode ocupar várias linhas; avalia-se a instrução inteira (até ";" ou \\G). */
function classificarComandoSql(comando: string): ResultadoDeRisco {
  const resultados: ResultadoDeRisco[] = [];
  let buf = "";
  const fechar = () => {
    if (buf.trim()) resultados.push(classificarLinhaSql(buf));
    buf = "";
  };
  for (const bruta of comando.split(/\r?\n/)) {
    const l = bruta.trim();
    if (!l || l.startsWith("--")) continue;
    if (l.startsWith("\\") || INICIO_DE_SHELL.test(l)) {
      fechar();
      resultados.push(classificarLinhaSql(l));
      continue;
    }
    buf += ` ${l}`;
    if (/;\s*$|\\G\s*$/.test(l)) fechar();
  }
  fechar();
  let nivel: NivelDeRisco = "info";
  const motivos: string[] = [];
  for (const r of resultados) {
    if (ORDEM_DO_RISCO.indexOf(r.nivel) > ORDEM_DO_RISCO.indexOf(nivel)) nivel = r.nivel;
    for (const x of r.motivos) if (!motivos.includes(x)) motivos.push(x);
  }
  return { nivel, motivos: nivel === "info" ? motivos.slice(0, 1) : motivos };
}

/** Classifica um comando de uma ou várias linhas: vale o maior risco entre as linhas. */
export function classificarComando(comando: string, tipo: TipoDeComando, plataforma?: string): ResultadoDeRisco {
  if (tipo === "sql") return classificarComandoSql(comando);
  const linhas = comando.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  let nivel: NivelDeRisco = "info";
  const motivos: string[] = [];
  for (const linha of linhas) {
    // No Linux, pipes e sequências são analisados inteiros (as regras consideram o contexto).
    const r = classificarLinha(linha, tipo, plataforma);
    nivel = maiorRisco(nivel, r.nivel);
    for (const motivo of r.motivos) if (!motivos.includes(motivo)) motivos.push(motivo);
  }
  return { nivel, motivos };
}

/** O comando altera algo? (tudo acima de "Consulta") */
export function alteraAlgo(nivel: NivelDeRisco): boolean {
  return nivel !== "info";
}

/** Mascara senhas e segredos antes de gravar no histórico ou na trilha. */
export function mascararSegredos(comando: string): string {
  return comando
    .replace(/\b(password|secret|passwd|key-string|community|psk|pre-shared-key)(\s+\d)?\s+('[^']*'|"[^"]*"|\S+)/gi, (_m: string, w: string, n: string | undefined) => `${w}${n ?? ""} ********`)
    .replace(/\b((?:mysql|mariadb|mysqldump|mysqladmin)\b[^|\n]*?\s-p)(\S+)/g, "$1********")
    .replace(/(--password[= ])(\S+)/g, "$1********")
    .replace(/\b(identified\s+(?:with\s+\w+\s+)?by\s+)('[^']*'|"[^"]*"|\S+)/gi, "$1'********'")
    .replace(/\b(PGPASSWORD=)(\S+)/g, "$1********")
    .replace(/(:\/\/[^:\s/]+:)[^@\s]+@/g, "$1********@");
}
