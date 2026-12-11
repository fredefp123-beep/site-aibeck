# Regras do projeto — Site AIBeck

- Tudo que vai pro ar fica em `site/` (o Netlify publica sem build).
- A home (`site/index.html`) é gerada pela pasta `novo/` (Vite, modelo de cromo 3D): edite em `novo/`, rode `npm ci` e `npm run publicar` dentro dela e faça commit do que mudar em `site/`. Não edite `site/index.html` à mão.
- Nunca alterar a `main` direto: criar branch, abrir PR e aguardar aprovação do Frederico.
- Preservar a identidade visual oficial da AIBeck (logo e cores azul/ciano).
- O formulário usa Netlify Forms (`name="aibeck-leads"`, `data-netlify="true"`): não remover esses atributos.
- Analytics: nunca enviar nome, contato ou texto do briefing nos eventos.
- Antes de entregar, conferir no celular (largura 375px) e no desktop.
