# 12. Administração

> Preferências, identidade visual, listas do sistema, termos, backups, rotinas e lixeira.

- [Preferências](#preferencias)
- [Identidade visual](#identidade)
- [Segurança da conta](#seguranca)
- [Listas do sistema](#listas)
- [Termos de responsabilidade](#termos)
- [Backups](#backups)
- [Rotinas e integrações](#rotinas)
- [Desativados (lixeira)](#lixeira)
- [RFID e SSO](#rfid-sso)

---

<a id="preferencias"></a>

## Preferências

**Configurações › Preferências** define o comportamento geral: exibir ou esconder valores nas listas, ligar o módulo contábil, formato da etiqueta de patrimônio, prazo padrão de devolução e afins.

<a id="identidade"></a>

## Identidade visual

**Configurações › Identidade visual** aceita o logotipo da entidade e a cor principal, aplicados nas telas, nos relatórios em PDF e nos termos de responsabilidade.

<a id="seguranca"></a>

## Segurança da conta

**Configurações › Segurança da conta** é da sua própria conta, não das dos outros: é onde se liga a verificação em duas etapas e se geram os códigos de recuperação. O passo a passo está no capítulo de acessos.

<a id="listas"></a>

## Listas do sistema

**Configurações › Listas do sistema** é onde toda classificação do SIGPAT é cadastrada. Não existe lista fixa no código: tipo de pessoa, tipo de local, tipo de movimentação, tipo de manutenção, combustível, categoria de veículo, situação do veículo, tipo de documento, posição de pneu e outras — todas se editam aqui.

- Cada item tem **rótulo** (o que aparece na tela, livre para mudar) e **código** (a chave interna, estável).
- Renomear é seguro: os registros antigos continuam ligados pelo código.
- Itens fora de uso são **desativados**, não apagados — os registros históricos continuam mostrando o nome certo.
- O sistema sugere listas iniciais conforme o tipo da entidade: a igreja recebe pastor, diácono e líder de célula; a escola recebe professor e aluno.

> **Atenção —** Algumas listas têm itens de sistema, que não podem ser removidos porque uma regra depende deles. Eles aparecem marcados e só aceitam mudança de rótulo.

<a id="termos"></a>

## Termos de responsabilidade

**Configurações › Termos** guarda os modelos de termo. Cada categoria pode exigir termo na entrega e ter texto próprio. O termo é gerado em PDF, enviado para aceite e arquivado com data, hora e IP do aceite.

<a id="backups"></a>

## Backups

**Configurações › Backups** gera e lista as cópias do banco de dados. O arquivo fica na pasta de armazenamento do servidor.

> **Importante —** Backup guardado no mesmo servidor não protege contra perda do servidor. Leve as cópias para outro lugar — nuvem, disco externo, outra máquina.

<a id="rotinas"></a>

## Rotinas e integrações

**Configurações › Rotinas e integrações** dispara e acompanha as tarefas automáticas: envio de alertas por e-mail, backup programado e chamadas de webhook para outros sistemas.

<a id="lixeira"></a>

## Desativados (lixeira)

**Administração › Desativados** reúne tudo o que saiu de circulação, de qualquer módulo. Dali se restaura o que foi desativado por engano. O registro nunca deixa o banco.

<a id="rfid-sso"></a>

## RFID e SSO

- **RFID e portais** — cadastro dos leitores fixos e das antenas, para leitura em massa na entrada e na saída.
- **SSO e diretórios** — integração com login corporativo, para quem já tem um diretório de usuários.

---

← [Usuários, grupos e acesso](11-acessos.md) · [Índice](README.md) · [Dúvidas frequentes](13-duvidas.md) →

*Capítulo 12 de 13 — Manual do SIGPAT*
