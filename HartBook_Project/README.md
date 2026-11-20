# HartBook API

API para cadastro de usuários e organizações, criação de ebooks, envio de documentos-base e geração de capítulos.

## Estrutura

A organização foi aproximada do padrão usado em `Aula12`:

- `model`: classes DAO responsáveis pelo acesso ao PostgreSQL.
- `application`: serviços que concentram as regras de negócio.
- `principal`: controllers REST que recebem as requisições HTTP.
- `domain`: modelos e enums do projeto.
- `infrastructure`: recursos técnicos, como armazenamento local de arquivos e implementação inicial do gerador.
- `shared`: validações, hash de senha e tratamento de erros compartilhados.

## Acesso ao banco

Cada DAO segue o estilo da aula: injeta `DataSource`, inicializa um `JdbcTemplate` com `@PostConstruct` e executa SQL diretamente. Os valores são enviados em `Object[]`, na mesma ordem dos `?` da instrução SQL. Consultas de um registro usam `queryForMap`; listas usam `queryForList`; operações de escrita usam `update` ou `queryForObject` quando precisam recuperar o ID gerado.

Não foi usado Spring Data Repository nem JPA/Hibernate. O PostgreSQL continua guardando os dados e os metadados dos documentos; os arquivos enviados ficam no diretório local configurado.

## Configuração

Edite `src/main/resources/application.yml` para informar URL, usuário e senha do PostgreSQL. O padrão está configurado para o banco `hartbook`, porta `5432`, usuário `postgres` e senha `root`.

O arquivo `schema-postgres.sql` é executado na inicialização por `spring.sql.init`.

## Executar

Com Java 17 ou superior e Maven instalados:

```bash
mvn spring-boot:run
```

A API inicia na porta `8080`.

## Endpoints

- `POST /users` e `GET /users/{id}`
- `POST /organizations`, `GET /organizations/{id}` e `POST /organizations/{id}/users`
- `POST /ebooks`, `GET /ebooks/{id}`, `GET /ebooks/{id}/chapters` e `POST /ebooks/{id}/generate`
- `POST /ebooks/{ebookId}/documents` e `GET /ebooks/{ebookId}/documents`

O envio de documento usa `multipart/form-data`, com o campo `file`.

## Observação sobre geração

O `TemplateEbookGenerator` é a implementação inicial de `EbookGenerator`. Ele cria capítulos-modelo; não chama um provedor externo de IA nesta versão. A interface permite substituir essa implementação posteriormente.
