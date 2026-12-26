# OS SONHOS
Aplicação independente para uma rede de terreiros de Umbanda.

## Desenvolvimento
1. Instale Node.js LTS.
2. Execute npm install.
3. Copie .env.example para .env.local e preencha URL e chave publicável do projeto exclusivo OS SONHOS.
4. Execute npm run dev.

## Backend
O esquema inicial está em supabase/schema.sql. Ele foi preparado para um projeto Supabase exclusivo do OS SONHOS, com RLS e isolamento por terreiro. Não aplicar no projeto VILLA CLUBE ou VILLA CLUBE AI.
Convites reais devem ser emitidos por função de servidor usando segredo Supabase; nunca colocar chave secreta/service role no navegador.

## Estado
A interface inicial é demonstrativa. Autenticação, convites por e-mail, persistência e gestão real dependem da configuração do projeto Supabase próprio.


## Biblioteca independente do Tarô
A aba Tarô inclui a Biblioteca de Estudos do Tarô, separada dos materiais de Conhecimento. A interface aceita PDF, imagens (JPG, PNG, WEBP e GIF) e documentos DOC, DOCX e ODT, até 50 MiB por arquivo. A publicação e a exclusão são exibidas apenas para a conta administrativa autenticada.

### Ativação no Supabase
1. Confirme que o bucket público `site-pdfs` já existe (é o bucket usado pela Biblioteca PDF do projeto).
2. No SQL Editor do Supabase, execute `supabase/tarot-library.sql`.
3. Confirme que a tabela `profiles` possui `id` e `platform_role`, e que o perfil administrativo autorizado tem `platform_role = 'national_admin'`.
4. Faça o build e publique a aplicação no serviço de hospedagem do site.

A alteração no ZIP não publica automaticamente o site na hospedagem. A biblioteca fica operacional após aplicar a migração SQL e publicar esta versão da aplicação.
