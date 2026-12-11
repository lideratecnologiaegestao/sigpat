import { describe, it, expect } from "vitest";
import { classificarComando, mascararSegredos } from "@/lib/rede/risco";

/** Os casos são os do NetAdminDesk (tests/unit/risk.test.ts), traduzidos, sem os do UserGate. */
const L = (c: string) => classificarComando(c, "linux").nivel;
const S = (c: string) => classificarComando(c, "switch").nivel;
const Q = (c: string) => classificarComando(c, "sql").nivel;

describe("classificador de risco de comandos", () => {
  it("Linux: consulta não conta como alteração", () => {
    for (const c of ["ls -la /etc", "cat /etc/passwd", "head -n 20 /etc/passwd", "last -x reboot", "journalctl -u ssh | grep reboot", "systemctl status nginx", "fdisk -l", "apt list --upgradable", "ip -br addr", 'mysql -e "SELECT 1 WHERE a <> b"']) {
      expect(L(c), c).toBe("info");
    }
  });

  it("Linux: comandos perigosos e críticos", () => {
    expect(L("rm -rf /")).toBe("critical");
    expect(L("sudo mkfs.ext4 /dev/sdb1")).toBe("critical");
    expect(L("dd if=/dev/zero of=/dev/sda")).toBe("critical");
    expect(L('psql -c "DROP DATABASE prod"')).toBe("critical");
    expect(L("sudo systemctl stop nginx")).toBe("danger");
    expect(L("sudo reboot")).toBe("danger");
    expect(L("chmod -R 777 /srv")).toBe("danger");
    expect(L("sudo userdel joao")).toBe("danger");
    expect(L("sudo apt purge nginx")).toBe("danger");
    expect(L("sudo ufw allow 22/tcp")).toBe("danger");
    expect(L('sudo sed -i "s/a/b/" /etc/ssh/sshd_config')).toBe("danger");
    expect(L('ssh admin@h "sudo reboot"')).toBe("danger");
    expect(L("ls; rm -rf /tmp/x")).toBe("danger");
  });

  it("Linux: comandos que alteram", () => {
    expect(L("sudo apt install htop")).toBe("change");
    expect(L("mkdir -p /srv/x")).toBe("change");
    expect(L("echo 1 > out.txt")).toBe("change");
    expect(L("sudo systemctl start nginx")).toBe("change");
  });

  it("switches", () => {
    expect(S("show running-config")).toBe("info");
    expect(S("SW-CORE-1# show version")).toBe("info");
    expect(S("reload in 5")).toBe("danger");
    expect(S("reload cancel")).toBe("change");
    expect(S("(config)#no vlan 202")).toBe("danger");
    expect(S("switchport trunk allowed vlan 10,20")).toBe("danger");
    expect(S("switchport trunk allowed vlan add 10")).toBe("change");
    expect(S("default interface range fastEthernet 0/1-24")).toBe("danger");
    expect(S("copy tftp://1.1.1.1/fw.ros image")).toBe("critical");
    expect(S("interface b11 disable")).toBe("danger");
    expect(S("end")).toBe("info");
    // sem as regras do UserGate, "shutdown" é sempre desligar a interface
    expect(S("shutdown")).toBe("danger");
  });

  it("mascara segredos", () => {
    expect(mascararSegredos("username admin password Secr3t privilege 15")).toBe("username admin password ******** privilege 15");
    expect(mascararSegredos("enable secret 5 $1$abc")).toBe("enable secret 5 ********");
    expect(mascararSegredos("mysql -uroot -pTopSecret db")).toBe("mysql -uroot -p******** db");
    expect(mascararSegredos("ssh -p 2222 host")).toBe("ssh -p 2222 host");
    expect(mascararSegredos("curl https://u:pw@host/x")).toBe("curl https://u:********@host/x");
  });

  it("mascara senhas de SQL, inclusive entre aspas com espaços", () => {
    expect(mascararSegredos("CREATE ROLE app_user LOGIN PASSWORD 'my secret pass';")).toBe("CREATE ROLE app_user LOGIN PASSWORD ********;");
    expect(mascararSegredos("CREATE USER 'u'@'localhost' IDENTIFIED BY 'a b c';")).toBe("CREATE USER 'u'@'localhost' IDENTIFIED BY '********';");
    expect(mascararSegredos("PGPASSWORD=Secr3t psql -h db -U app")).toBe("PGPASSWORD=******** psql -h db -U app");
    expect(mascararSegredos("mysql -u root -pSecr3t shop")).toBe("mysql -u root -p******** shop");
  });

  it("casos do SIGPAT", () => {
    const raiz = classificarComando("rm -rf /", "linux");
    expect(raiz.nivel).toBe("critical");
    expect(raiz.motivos).toEqual(["apaga recursivamente a raiz do sistema de arquivos"]);
    expect(L("systemctl restart nginx")).not.toBe("info");
    expect(Q("SELECT 1")).toBe("info");
  });

  it("nenhum motivo sai em cirílico", () => {
    const amostra = ["rm -rf /", "sudo reboot", "ls", "chmod -R 777 /srv", "DROP DATABASE x;", "show version", "foo bar"];
    for (const c of amostra) {
      for (const tipo of ["linux", "switch", "sql"] as const) {
        for (const m of classificarComando(c, tipo).motivos) expect(m).not.toMatch(/[\u0400-\u04FF]/);
      }
    }
  });
});
