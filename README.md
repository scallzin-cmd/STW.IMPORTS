# STW.IMPORTS — pronto para conectar e publicar

Projeto React + Vite. O arquivo `.env` já contém a URL e a chave PUBLICÁVEL fornecidas pelo proprietário. A chave publishable é apropriada para uso no navegador; nunca adicione `service_role` ou `sb_secret` ao site.

## 1. Banco Supabase
A conta proprietária já cadastrada tem o UUID `cde7ae77-af9b-490a-945e-87a04b6a9e92`.
No Supabase → SQL Editor, crie uma consulta nova e execute o arquivo `supabase/schema.sql`. Ele restringe alterações e uploads a esse usuário. Mantenha o cadastro público de usuários desativado.

## 2. Publicar pelo celular
1. Extraia este ZIP no celular (aplicativo Arquivos → ZIP → Extrair).
2. Crie um repositório no GitHub: https://github.com/new
3. No repositório, use Add file → Upload files e envie o conteúdo da pasta extraída (incluindo `src`, `supabase`, `package.json`, `index.html` e `.env`).
4. Na Vercel: https://vercel.com/new → Import Git Repository → selecione o repositório.
5. Framework preset: Vite; Build command: `npm run build`; Output directory: `dist`.
6. Em Environment Variables, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os mesmos valores do `.env`. Não publique o arquivo `.env` em repositório público; prefira repositório privado e configure as variáveis na Vercel.
7. Clique Deploy. A Vercel fornecerá o link público.

## 3. Painel
Abra a loja e toque em Painel administrativo. Entre com o e-mail e a senha do usuário proprietário do Supabase. O painel permite cadastrar, editar, ocultar/excluir produtos e enviar fotos.
