import { describe, it, expect } from "vitest";
import { MASCARA, mascararConfiguracao, mascararLinha, mascararTexto } from "@/lib/rede/mascarar";

/**
 * O que o SIGPAT guarda do app SIGPAT Rede não pode levar segredo (FR-07,
 * docs/16 §17.5: "teste com configurações de cada plataforma"). Cada trecho
 * abaixo tem segredos marcados com SEGREDO; depois de mascarar, nenhum pode
 * sobrar — e as linhas sem segredo ficam como estavam.
 */

function semSegredo(original: string, esperadoMascaradas?: number) {
  const r = mascararConfiguracao(original);
  expect(r.texto).not.toMatch(/SEGREDO/);
  // linhas sem segredo não mudam
  const antes = original.split("\n");
  const depois = r.texto.split("\n");
  expect(depois).toHaveLength(antes.length);
  antes.forEach((l, i) => { if (!/SEGREDO/.test(l)) expect(depois[i]).toBe(l); });
  if (esperadoMascaradas !== undefined) expect(r.linhasMascaradas).toBe(esperadoMascaradas);
  return r.texto;
}

describe("máscara do que o SIGPAT guarda", () => {
  it("Cisco IOS e Intelbras (sintaxe parecida)", () => {
    const t = semSegredo([
      "hostname SW-SALA-204",
      "service password-encryption",
      "enable secret 9 $9$SEGREDO1",
      "enable password 7 SEGREDO2",
      "username admin privilege 15 secret 5 $1$SEGREDO3",
      "username op password 0 SEGREDO4",
      "snmp-server community SEGREDO5 RO",
      "snmp-server host 10.0.0.9 version 2c SEGREDO6",
      "snmp-server user monit grupo v3 auth sha SEGREDO7 priv aes 128 SEGREDO8",
      "tacacs-server host 10.0.0.5 key 7 SEGREDO9",
      "radius-server key SEGREDO10",
      "tacacs server ISE",
      " address ipv4 10.0.0.5",
      " key 7 SEGREDO11",
      "crypto isakmp key SEGREDO12 address 200.1.1.1",
      "ntp authentication-key 1 md5 SEGREDO13",
      "interface Gi1/0/1",
      " standby 1 authentication md5 key-string SEGREDO14",
      " ip ospf message-digest-key 1 md5 SEGREDO15",
      " switchport access vlan 20",
      "line vty 0 4",
      " password SEGREDO16",
    ].join("\n"), 15);
    expect(t).toContain(`snmp-server community ${MASCARA} RO`);
    expect(t).toContain(`crypto isakmp key ${MASCARA} address 200.1.1.1`);
  });

  it("HPE Aruba: ArubaOS-Switch e AOS-CX", () => {
    semSegredo([
      'hostname "SW-ALMOX"',
      'password manager user-name "admin" plaintext "SEGREDO1"',
      'snmp-server community "SEGREDO2" operator',
      'snmpv3 user "monit" auth sha "SEGREDO3" priv aes "SEGREDO4"',
      "radius-server host 10.0.0.5 key SEGREDO5",
      "user admin group administrators password plaintext SEGREDO6",
      "user op group operators password ciphertext AQBapSEGREDO7",
      "snmpv3 user monit auth sha auth-pass plaintext SEGREDO8 priv aes priv-pass plaintext SEGREDO9",
      "radius-server host 10.0.0.6 key plaintext SEGREDO10 vrf mgmt",
      "vlan 20",
      "    name ADMINISTRACAO",
    ].join("\n"));
  });

  it("Huawei VRP", () => {
    const t = semSegredo([
      "sysname SW-CORE",
      "aaa",
      " local-user admin password irreversible-cipher $1a$SEGREDO1",
      " local-user op password cipher %^%#SEGREDO2",
      "snmp-agent community read cipher %^%#SEGREDO3",
      "snmp-agent community write SEGREDO4",
      "snmp-agent usm-user v3 monit authentication-mode sha cipher SEGREDO5 privacy-mode aes128 cipher SEGREDO6",
      "snmp-agent target-host trap address udp-domain 10.0.0.9 params securityname cipher SEGREDO7",
      "hwtacacs-server shared-key cipher SEGREDO8",
      "radius-server shared-key cipher SEGREDO9",
      "interface GigabitEthernet0/0/1",
      " port link-type access",
    ].join("\n"));
    expect(t).toContain("local-user admin password irreversible-cipher " + MASCARA);
  });

  it("TP-Link JetStream", () => {
    semSegredo([
      "hostname SW-RECEPCAO",
      "user name admin privilege admin secret 5 SEGREDO1",
      "user name op privilege user password 0 SEGREDO2",
      "snmp-server community SEGREDO3 read-only",
      "enable password SEGREDO4",
      "vlan 30",
    ].join("\n"));
  });

  it("MikroTik RouterOS (export com show-sensitive)", () => {
    semSegredo([
      "/system identity set name=RB-PREFEITURA",
      "/user add name=suporte group=full password=SEGREDO1",
      '/interface wireless security-profiles add name=wpa mode=dynamic-keys wpa2-pre-shared-key="SEGREDO 2"',
      "/ppp secret add name=vpn1 password=SEGREDO3 service=l2tp",
      "/radius add address=10.0.0.5 secret=SEGREDO4 service=login",
      "/snmp community add name=monit authentication-password=SEGREDO5 encryption-password=SEGREDO6",
      "/interface wireguard add listen-port=13231 name=wg1 private-key=\"SEGREDO7\"",
      "/ip address add address=10.1.0.1/24 interface=bridge",
    ].join("\n"));
  });

  it("FortiGate (inclui a comunidade SNMP, que lá é `set name`, e a chave privada)", () => {
    semSegredo([
      "config system admin",
      '    edit "admin"',
      "        set password ENC SH2SEGREDO1",
      "    next",
      "end",
      "config vpn ipsec phase1-interface",
      '    edit "matriz"',
      "        set psksecret ENC SEGREDO2",
      "    next",
      "end",
      "config system snmp community",
      "    edit 1",
      '        set name "SEGREDO3"',
      "        config hosts",
      "            edit 1",
      "                set ip 10.0.0.9 255.255.255.255",
      "            next",
      "        end",
      "    next",
      "end",
      "config system global",
      '    set hostname "FW-SEDE"',
      "end",
      "config vpn certificate local",
      '    edit "cert"',
      '        set private-key "-----BEGIN ENCRYPTED PRIVATE KEY-----',
      "MIIFHzBJBgkqSEGREDO4",
      "AbCdSEGREDO5",
      '-----END ENCRYPTED PRIVATE KEY-----"',
      "    next",
      "end",
    ].join("\n"));
  });

  it("pfSense / OPNsense (config.xml)", () => {
    semSegredo([
      "<system>",
      "  <hostname>fw-camara</hostname>",
      "  <user><name>admin</name><bcrypt-hash>$2y$10$SEGREDO1</bcrypt-hash></user>",
      "</system>",
      "<snmpd><rocommunity>SEGREDO2</rocommunity></snmpd>",
      "<ipsec><phase1><pre-shared-key>SEGREDO3</pre-shared-key></phase1></ipsec>",
      "<cert><prv>LS0tLSSEGREDO4</prv></cert>",
      "<ldap_bindpw>SEGREDO5</ldap_bindpw>",
    ].join("\n"));
  });

  it("Linux e bancos de dados (texto de comando)", () => {
    const casos = [
      "mysql -u root -pSEGREDO1 -e 'show databases'",
      "mysqldump --password=SEGREDO2 banco > b.sql",
      "PGPASSWORD=SEGREDO3 psql -h 10.0.0.2 -U postgres",
      "sshpass -p SEGREDO4 ssh admin@10.0.0.1",
      "curl -u admin:SEGREDO5 https://10.0.0.1/api",
      "CREATE USER app IDENTIFIED BY 'SEGREDO6';",
      "ALTER ROLE app WITH PASSWORD 'SEGREDO7';",
      "git clone https://usuario:SEGREDO8@git.exemplo/repo.git",
      "echo PrivateKey = SEGREDO9 >> wg0.conf",
    ];
    for (const c of casos) expect(mascararTexto(c), c).not.toMatch(/SEGREDO/);
    expect(mascararLinha("df -h")).toBe("df -h");
    expect(mascararLinha("show running-config | include password")).toContain("password");
  });

  it("aplicar de novo não muda nada", () => {
    const original = "username admin secret 5 $1$x\nsnmp-server community abc RO\n/user add password=y";
    const uma = mascararConfiguracao(original).texto;
    const duas = mascararConfiguracao(uma);
    expect(duas.texto).toBe(uma);
    expect(duas.linhasMascaradas).toBe(0);
  });
});
