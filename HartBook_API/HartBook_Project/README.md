# HartBook API

API monolítica modular para criação de ebooks. Usa Spring Boot, JDBC/JdbcTemplate e PostgreSQL.

## Módulos
- user: criação e consulta de usuários
- organization: organizações e membros
- ebook: configuração, capítulos e geração
- document: upload de documentos base para o sistema de arquivos

## Configuração
Crie o banco PostgreSQL:

```sql
CREATE DATABASE hartbook;
```

Ajuste `src/main/resources/application.yml` com seu usuário e senha.

Execute:

```bash
mvn spring-boot:run
```

## Fluxo básico
1. `POST /users`
2. `POST /organizations`
3. `POST /organizations/{id}/users`
4. `POST /ebooks`
5. `POST /ebooks/{ebookId}/documents` com `multipart/form-data`
6. `POST /ebooks/{ebookId}/generate`

## Exemplo de criação de ebook

```json
{
  "organizationId": 1,
  "title": "Aprendendo Java",
  "theme": "TECHNICAL",
  "customTheme": null,
  "colorName": "Roxo",
  "colorHex": "#590979",
  "rules": "Use linguagem clara e exemplos práticos.",
  "targetAudience": "Iniciantes",
  "languageType": "SIMPLES",
  "observations": "Incluir exercícios quando possível."
}
```

## Geração
A arquitetura possui a porta `EbookGenerator`. A implementação atual (`TemplateEbookGenerator`) mantém a API funcional sem depender de uma chave externa. Para usar um provedor de IA real, substitua essa implementação por um adaptador que implemente `EbookGenerator`.
