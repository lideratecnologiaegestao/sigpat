import { describe, it, expect } from "vitest";
import { getTableColumns } from "drizzle-orm";
import { netProfiles } from "@/db/schema";
import { lerArquivoDeRede, separarCsv, lerSshConfig, decodificar, MAX_LINHAS } from "@/lib/rede/importar";
import { validarPerfil, normalizarHost, normalizarImpressao } from "@/lib/rede/validar";
import { reconhecerPlataforma, PLATAFORMAS } from "@/lib/rede/plataformas";

/** Os perfis válidos de uma leitura. */
const perfis = (l: ReturnType<typeof lerArquivoDeRede>) =>
  l.linhas.map((x) => (x.resultado.ok ? x.resultado.perfil : null));

describe("perfil de rede: nenhum campo guarda senha (FR-02)", () => {
  const SEGREDO = /pass|senha|secret|segredo|token|private|community/i;

  it("a tabela não tem coluna de segredo", () => {
    const colunas = Object.values(getTableColumns(netProfiles)).map((c) => c.name);
    expect(colunas.filter((c) => SEGREDO.test(c))).toEqual([]);
  });

  it("o perfil validado não carrega campo fora do tipo, nem uma senha enfiada", () => {
    const v = validarPerfil({ host: "10.0.0.1", password: "S3nh@!", senha: "x" } as never);
    expect(v.ok).toBe(true);
    if (!v.ok) return;
    expect(Object.keys(v.perfil).filter((k) => SEGREDO.test(k))).toEqual([]);
    expect(JSON.stringify(v.perfil)).not.toContain("S3nh@!");
  });

  it("a coluna de senha da planilha é descartada sem ler", () => {
    const csv = "nome;ip;usuario;senha;enable_secret;community\nSW-01;10.0.0.1;admin;S3nh@!;En@ble;publ1c\n";
    const l = lerArquivoDeRede("equipamentos.csv", csv);
    expect(l.erros).toEqual([]);
    expect(l.segredosIgnorados).toEqual(["senha", "enable_secret", "community"]);
    const tudo = JSON.stringify(l);
    for (const s of ["S3nh@!", "En@ble", "publ1c"]) expect(tudo).not.toContain(s);
    expect(perfis(l)[0]).toMatchObject({ host: "10.0.0.1", username: "admin" });
  });
});

describe("validação do perfil", () => {
  it("aceita IPv4, IPv6, nome e porta serial; recusa o resto", () => {
    expect(normalizarHost("10.0.0.1", "ssh")).toBe("10.0.0.1");
    expect(normalizarHost("[FE80::1]", "ssh")).toBe("fe80::1");
    expect(normalizarHost("::ffff:10.0.0.1", "ssh")).toBe("::ffff:10.0.0.1");
    expect(normalizarHost("SW-Core.Sede.local.", "ssh")).toBe("sw-core.sede.local");
    expect(normalizarHost("com3", "serial")).toBe("COM3");
    expect(normalizarHost("/dev/ttyUSB0", "serial")).toBe("/dev/ttyUSB0");
    expect(normalizarHost("10.0.0.256", "ssh")).toBeNull();
    expect(normalizarHost("10.0.0", "ssh")).toBeNull();
    expect(normalizarHost("sw core", "ssh")).toBeNull();
    expect(normalizarHost("10.0.0.1", "serial")).toBeNull();
    expect(normalizarHost("1:2:3:4:5:6:7:8:9", "ssh")).toBeNull();
  });

  it("porta padrão por protocolo, faixa de porta e velocidade serial", () => {
    const ssh = validarPerfil({ host: "10.0.0.1" });
    expect(ssh.ok && ssh.perfil).toMatchObject({ protocol: "ssh", port: 22, serialBaud: null, platform: "generico" });
    const telnet = validarPerfil({ host: "10.0.0.1", protocol: "telnet" });
    expect(telnet.ok && telnet.perfil.port).toBe(23);
    const serial = validarPerfil({ host: "COM4", protocol: "serial", port: 22 });
    expect(serial.ok && serial.perfil).toMatchObject({ port: null, serialBaud: 9600 });
    expect(validarPerfil({ host: "10.0.0.1", port: 70000 }).ok).toBe(false);
    expect(validarPerfil({ host: "10.0.0.1", port: "abc" }).ok).toBe(false);
    expect(validarPerfil({ host: "COM4", protocol: "serial", serialBaud: 12345 }).ok).toBe(false);
    expect(validarPerfil({ host: "10.0.0.1", protocol: "rdp" }).ok).toBe(false);
    expect(validarPerfil({ host: "10.0.0.1", platform: "inexistente" }).ok).toBe(false);
    expect(validarPerfil({ host: "10.0.0.1", username: "dois nomes" }).ok).toBe(false);
  });

  it("impressão digital: SHA256 do OpenSSH ou MD5; só no SSH", () => {
    const sha = "SHA256:" + "A".repeat(43);
    expect(normalizarImpressao(sha + "=")).toBe(sha);
    expect(normalizarImpressao("AA:bb:" + "cc:".repeat(13) + "dd")).toBe("MD5:aa:bb:" + "cc:".repeat(13) + "dd");
    expect(normalizarImpressao("qualquer coisa")).toBeNull();
    const telnet = validarPerfil({ host: "10.0.0.1", protocol: "telnet", hostKeyFingerprint: sha, legacyAlgorithms: true });
    expect(telnet.ok && telnet.perfil).toMatchObject({ hostKeyFingerprint: null, legacyAlgorithms: false });
  });
});

describe("plataformas", () => {
  it("reconhece fabricante solto, código do SIGPAT e código do NetAdminDesk", () => {
    expect(reconhecerPlataforma("Switch HP 2530")).toBe("aruba-os");
    expect(reconhecerPlataforma("hp-procurve")).toBe("aruba-os");
    expect(reconhecerPlataforma("cisco-sg300")).toBe("cisco-sb");
    expect(reconhecerPlataforma("Cisco Catalyst 9200")).toBe("cisco-ios");
    expect(reconhecerPlataforma("Nexus 9000")).toBe("cisco-nxos");
    expect(reconhecerPlataforma("MikroTik CCR1009")).toBe("mikrotik");
    expect(reconhecerPlataforma("FortiGate 60F")).toBe("fortinet");
    expect(reconhecerPlataforma("Intelbras SG 2404")).toBe("intelbras");
    expect(reconhecerPlataforma("Ubuntu 24.04")).toBe("linux");
    expect(reconhecerPlataforma("generic-ssh")).toBe("generico");
    expect(reconhecerPlataforma("osnovo")).toBeNull();
    expect(reconhecerPlataforma("")).toBeNull();
  });

  it("o catálogo segue a decisão de 10/12/2026: sem UserGate e sem OSNOVO", () => {
    const ids = PLATAFORMAS.map((p) => p.id);
    expect(ids).toEqual(expect.arrayContaining(["cisco-ios", "aruba-os", "huawei-vrp", "intelbras", "tplink", "mikrotik", "fortinet", "pfsense", "linux"]));
    expect(ids.some((i) => /usergate|osnovo/.test(i))).toBe(false);
  });
});

describe("leitura dos arquivos", () => {
  it("CSV: separador da 1ª linha, aspas, cabeçalho em português", () => {
    expect(separarCsv("a;b\n\"x;y\";\"di\"\"z\"\n")).toEqual([["a", "b"], ["x;y", "di\"z"], [""]]);
    expect(separarCsv("a\tb\n1\t2")).toEqual([["a", "b"], ["1", "2"]]);
    const csv = "Patrimônio,Endereço,Porta,Protocolo,Plataforma,Usuário,Intermediário,Somente leitura,Modelo\n"
      + "PAT-1,10.0.0.1,2222,ssh,Huawei S5720,adm,,sim,X\n"
      + "PAT-2,COM3,,serial,Switch HP,,,não,Y\n"
      + "PAT-3,10.0.0.999,,,,,,,\n";
    const l = lerArquivoDeRede("lista.csv", csv);
    expect(l.formato).toBe("csv");
    expect(l.avisos.join(" ")).toContain("Modelo");
    expect(l.linhas.map((x) => x.tombamento)).toEqual(["PAT-1", "PAT-2", "PAT-3"]);
    expect(perfis(l)[0]).toMatchObject({ host: "10.0.0.1", port: 2222, platform: "huawei-vrp", readOnly: true, username: "adm" });
    expect(perfis(l)[1]).toMatchObject({ host: "COM3", protocol: "serial", platform: "aruba-os", readOnly: false });
    expect(l.linhas[2].resultado.ok).toBe(false);
    expect(l.linhas[2].linha).toBe(4);
  });

  it("CSV sem coluna de endereço é recusado com o motivo", () => {
    const l = lerArquivoDeRede("x.csv", "nome;modelo\nA;B\n");
    expect(l.erros[0]).toMatch(/coluna do endereço/);
  });

  it("TXT: endereço e, se houver, o tombamento ou nome; # comenta", () => {
    const l = lerArquivoDeRede("lista.txt", "# rede da sede\n10.0.0.1 SW-01\nSwitch do térreo 10.0.0.2\n\nsw3.sede.local  # sem nome\n");
    expect(l.formato).toBe("txt");
    expect(l.linhas.map((x) => [x.linha, x.tombamento, x.resultado.ok && x.resultado.perfil.host])).toEqual([
      [2, "SW-01", "10.0.0.1"], [3, "Switch do térreo", "10.0.0.2"], [5, null, "sw3.sede.local"],
    ]);
  });

  it("ssh_config: pula curinga, fica com o último salto, marca algoritmo antigo, descarta a chave", () => {
    const cfg = [
      "Host *", "  ServerAliveInterval 30",
      "Host bastiao", "  HostName 200.1.2.3", "  User adm", "  IdentityFile ~/.ssh/id_ed25519",
      "Host sw-core core", "  HostName 10.0.0.1", "  Port 2222", "  ProxyJump adm@bastiao:22",
      "  KexAlgorithms +diffie-hellman-group1-sha1",
      "Host velho", "  HostName 10.0.0.9", "  ProxyJump a,b@c:22",
    ].join("\n");
    expect(lerSshConfig(cfg).map((h) => h.apelido)).toEqual(["bastiao", "sw-core", "velho"]);
    const l = lerArquivoDeRede("config", cfg);
    expect(l.formato).toBe("ssh-config");
    expect(l.segredosIgnorados).toEqual(["IdentityFile"]);
    expect(l.linhas[1]).toMatchObject({ nome: "sw-core", intermediario: "bastiao" });
    expect(perfis(l)[1]).toMatchObject({ host: "10.0.0.1", port: 2222, legacyAlgorithms: true });
    expect(l.linhas[2].intermediario).toBe("c");
    expect(l.linhas[2].avisos.join(" ")).toMatch(/cadeia/);
    expect(JSON.stringify(l)).not.toContain("id_ed25519");
  });

  it(".nadevices: plataforma, intermediário pelo id, impressão do knownHosts", () => {
    const fp = "SHA256:" + "B".repeat(43);
    const nad = JSON.stringify({
      format: "netadmin-desk-json", version: 1, content: "devices",
      devices: [
        { id: 7, name: "bastiao", host: "200.1.2.3", port: 22, protocol: "ssh", username: "adm", platform: "linux" },
        { id: 8, name: "SW-01", host: "10.0.0.1", port: 22, protocol: "ssh", platform: "hp-procurve", jumpDeviceId: 7, readOnly: true, keyPath: "C:/chaves/id" },
        { id: 9, name: "Velho", host: "10.0.0.2", port: 23, protocol: "telnet", platform: "osnovo" },
      ],
      knownHosts: [{ host: "10.0.0.1", port: 22, fingerprint: fp }],
      secrets: [{ deviceId: 8, kind: "password", value: "S3nh@!" }],
    });
    const l = lerArquivoDeRede("rede.nadevices", nad);
    expect(l.formato).toBe("nadevices");
    expect(l.linhas[1]).toMatchObject({ nome: "SW-01", intermediario: "bastiao" });
    expect(perfis(l)[1]).toMatchObject({ platform: "aruba-os", hostKeyFingerprint: fp, readOnly: true });
    expect(perfis(l)[2]).toMatchObject({ platform: "generico", protocol: "telnet", port: 23 });
    expect(l.linhas[2].avisos.join(" ")).toMatch(/osnovo/);
    expect(l.segredosIgnorados).toEqual(["secrets (1)", "keyPath"]);
    expect(JSON.stringify(l)).not.toContain("S3nh@!");
  });

  it(".nadevices cifrado é recusado com a instrução", () => {
    const l = lerArquivoDeRede("rede.nadevices", JSON.stringify({ format: "x", kdf: { n: 1 }, ciphertext: "..." }));
    expect(l.erros[0]).toMatch(/SEM as senhas/);
    expect(l.linhas).toEqual([]);
  });

  it("JSON em lista funciona como planilha", () => {
    const l = lerArquivoDeRede("x.json", JSON.stringify([{ tombamento: "PAT-9", ip: "10.9.9.9", senha: "nao" }]));
    expect(l.linhas[0]).toMatchObject({ linha: 1, tombamento: "PAT-9" });
    expect(l.segredosIgnorados).toEqual(["senha"]);
  });

  it("limite de linhas e arquivo vazio", () => {
    const muitas = Array.from({ length: MAX_LINHAS + 1 }, (_, i) => `10.${i >> 16 & 255}.${i >> 8 & 255}.${i & 255}`).join("\n");
    expect(lerArquivoDeRede("x.txt", muitas).erros[0]).toMatch(/limite/);
    expect(lerArquivoDeRede("x.txt", "  \n").erros[0]).toMatch(/vazio/);
  });

  it("planilha do Excel em Windows-1252 é lida com acento", () => {
    const bytes = new Uint8Array([0x45, 0x6e, 0x64, 0x65, 0x72, 0x65, 0xe7, 0x6f]); // "Endereço" em 1252
    expect(decodificar(bytes)).toBe("Endereço");
    expect(decodificar(new TextEncoder().encode("\uFEFFação"))).toBe("ação");
  });
});
