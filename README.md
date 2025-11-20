# 🔀 Narrative Flow - Canvas Chat Application

Uma aplicação interativa de canvas com chat AI, notas e sistema de branches. Construído com React e integração com Gemini API.

## 🎯 Funcionalidades

### Canvas Infinito
- **Pan & Zoom**: Arraste o canvas com o mouse, use Ctrl+Scroll para zoom
- **Grid de Fundo**: Grid visual para orientação espacial
- **Múltiplos Nós**: Crie quantos chats e notas quiser

### Chat Boxes
- **Integração com IA**:
  - Gemini 2.0 Flash (padrão)
  - Gemini Pro
  - Claude (simulado)
- **Histórico de Conversas**: Mantém contexto completo
- **Branching**: Selecione qualquer texto em uma resposta e crie um novo branch de conversa
- **Auto-resize**: Caixas de texto se expandem automaticamente

### Notes (Notas)
- **Editor Rico**: Suporta HTML e formatação
- **AI Expand**: Botão mágico ✨ para expandir conteúdo com IA
- **Arrastar & Redimensionar**: Movimente e redimensione livremente

### 🧠 Brain Panel (Painel de Contexto)
- **Gerenciamento de Recursos**: Adicione documentos, notas, contexto
- **Upload de Arquivos**: Suporta .md, .txt, .json, .pdf
- **Toggle On/Off**: Ative/desative recursos individualmente
- **Token Counter**: Estimativa de tokens em tempo real
- **Context Caching**: Sistema de cache simulado para otimização

## 🚀 Como Usar

### Configuração Inicial

1. **Adicione sua API Key do Gemini**:
   - Abra `app.js`
   - Linha 46: Substitua a API key pela sua
   ```javascript
   const apiKey = "SUA_API_KEY_AQUI";
   ```

2. **Abra o arquivo**:
   - Simplesmente abra `index.html` no navegador
   - Não precisa de build ou servidor local

### Controles

#### Canvas
- **Arrastar Canvas**: Clique e arraste no fundo cinza
- **Zoom**: Ctrl + Scroll do mouse
- **Desselecionar Tudo**: Clique no fundo sem Shift

#### Nós (Chat/Notes)
- **Mover**: Arraste pela barra superior
- **Redimensionar**: Arraste o canto inferior direito (hover para ver)
- **Deletar**: Clique no ✕ no canto superior direito
- **Selecionar Múltiplos**: Shift + Click

#### Chat
- **Enviar Mensagem**: Enter (Shift+Enter para nova linha)
- **Trocar Modelo**: Clique no nome do modelo no topo
- **Criar Branch**: Selecione texto em uma resposta e clique "Branch"

#### Brain Panel
1. Clique no ícone 🧠 no topo direito
2. **Adicionar Texto**: Clique em "➕ Texto"
3. **Upload Arquivo**: Clique em "☁️ Upload"
4. **Ativar/Desativar**: Use o checkbox em cada recurso
5. **Cache**: Clique em "Criar Context Cache" para simular caching

## 📁 Estrutura do Projeto

```
creative-forge-app/
├── index.html          # Página HTML principal
├── app.js             # Aplicação React completa
└── README.md          # Documentação
```

## 🎨 Features Técnicas

### Componentes
- **BrainPanel**: Gerenciamento de contexto e recursos
- **ChatBox**: Interface de chat com IA
- **NoteEditor**: Editor de notas com suporte a HTML
- **NarrativeFlow**: Componente principal com canvas

### State Management
- Estado local com React Hooks (useState, useRef, useCallback)
- Gerenciamento de transformações do canvas
- Sistema de drag & drop customizado

### Integração com IA
- API do Gemini via fetch
- Retry automático com exponential backoff
- Injeção de contexto do Brain Panel
- Suporte a histórico de conversas

## 🔧 Customização

### Adicionar Novos Modelos

Edite o array `MODELS` em `app.js`:

```javascript
const MODELS = [
  { id: 'seu-modelo', name: 'Nome do Modelo', icon: '🤖', color: 'text-blue-600' }
];
```

### Modificar Cores/Tema

Todas as cores usam Tailwind CSS. Edite as classes diretamente nos componentes React.createElement.

### Ajustar Token Estimation

Linha 43 em `app.js`:

```javascript
const estimateTokens = (text) => Math.ceil(text.length / 4);
```

## 🐛 Troubleshooting

### Chat não responde
- Verifique se adicionou a API key do Gemini
- Abra o Console (F12) para ver erros
- Verifique sua conexão com internet

### Canvas não se move
- Certifique-se de clicar no fundo cinza, não em um nó
- Tente recarregar a página

### Brain Panel não abre
- Clique no ícone 🧠 no canto superior direito
- Verifique se não há erros no console

## 📝 Próximas Funcionalidades

- [ ] Salvar/Carregar sessões (LocalStorage)
- [ ] Export para PDF/Markdown
- [ ] Colaboração em tempo real
- [ ] Mais tipos de nós (Imagens, PDFs, etc.)
- [ ] Atalhos de teclado
- [ ] Temas claro/escuro

## 📄 Licença

Este projeto é open source e está disponível sob a licença MIT.

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se livre para abrir issues ou pull requests.

---

**Desenvolvido com ❤️ usando React + Gemini AI**
