# Setup MySQL Hostinger - EcoTrash

## 1) Criar banco no hPanel

1. Acesse o hPanel da Hostinger.
2. Entre em **Banco de Dados > MySQL Databases**.
3. Crie:
   - Database: `ecotrash`
   - Usuario: `ecotrash_user`
   - Senha forte (12+ caracteres, com simbolos)
4. Guarde host, porta, usuario e senha.

## 2) Liberar acesso remoto

1. Em **Remote MySQL**, libere o IP do servidor onde a API vai rodar.
2. Evite usar `0.0.0.0/0`.
3. Se possivel, mantenha whitelist apenas de IP fixo.

## 3) Aplicar schema e seed

Use o phpMyAdmin da Hostinger:

1. Abra o banco `ecotrash`.
2. Execute `backend/sql/schema.sql`.
3. Execute `backend/sql/seed.sql`.

Ou via cliente SQL local:

```bash
mysql -h HOST -u USER -p < backend/sql/schema.sql
mysql -h HOST -u USER -p < backend/sql/seed.sql
```

## 4) Configurar API local/remota

1. No diretório `backend`, copie `.env.example` para `.env`.
2. Preencha:
   - `DB_HOST`
   - `DB_PORT`
   - `DB_NAME`
   - `DB_USER`
   - `DB_PASSWORD`
3. Rode:

```bash
npm install
npm run test:db
npm run start
```

## 5) Limites comuns da Hostinger

- Numero maximo de conexoes simultaneas por plano.
- Possivel restricao de CPU/IO para queries pesadas.
- Pode haver limite de tamanho do banco por plano.
- Em alguns planos, acesso remoto pode ter latencia maior.

Recomendacoes:

- Use pool de conexoes (`DB_CONNECTION_LIMIT`).
- Prefira queries com indice e `LIMIT`.
- Evite `SELECT *` em listagens grandes.

## 6) Backup e recuperacao

- Ative e valide backups automaticos do plano.
- Execute exportacoes periodicas manuais (`.sql`) para contingencia.
- Mantenha ao menos 1 backup externo (fora da Hostinger).
- Teste restauracao em ambiente de homologacao mensalmente.

## 7) Seguranca do banco

- Nunca commitar `.env` com credenciais.
- Rotacionar senha do banco a cada ciclo definido.
- Usar menor privilegio possivel para usuario da API.
- Limitar IP remoto autorizado.
- Monitorar tentativas de conexao e erros recorrentes.

## 8) Troubleshooting rapido

- `ER_ACCESS_DENIED_ERROR`: usuario/senha ou host incorretos.
- `ETIMEDOUT`: firewall/IP nao liberado ou host/porta invalidos.
- `ECONNREFUSED`: servico MySQL indisponivel ou endpoint errado.
- Latencia alta: revisar indice, plano e localizacao do servidor da API.
