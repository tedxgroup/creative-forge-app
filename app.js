const { useState, useRef, useEffect, useCallback } = React;

// --- Utilities ---

const renderMarkdown = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  const renderedLines = lines.map((line, idx) => {
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const content = line.trim().substring(2);
      return React.createElement('li', {
        key: idx,
        className: "ml-4 list-disc pl-1 marker:text-gray-400",
        dangerouslySetInnerHTML: {__html: parseInline(content)}
      });
    }
    if (line.trim().startsWith('### ')) {
      return React.createElement('h3', {
        key: idx,
        className: "text-sm font-bold text-gray-800 mt-3 mb-1",
        dangerouslySetInnerHTML: {__html: parseInline(line.trim().substring(4))}
      });
    }
    if (line.trim() === '') return React.createElement('div', { key: idx, className: "h-2" });
    return React.createElement('p', {
      key: idx,
      className: "mb-1 leading-relaxed",
      dangerouslySetInnerHTML: {__html: parseInline(line)}
    });
  });
  return React.createElement('div', { className: "text-sm text-gray-700" }, renderedLines);
};

const parseInline = (text) => {
  let parsed = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 rounded font-mono text-xs text-pink-500">$1</code>');
  return parsed;
};

// Simple Token estimator (rough approximation: 1 token ~= 4 chars)
const estimateTokens = (text) => Math.ceil(text.length / 4);

const callGeminiAPI = async (prompt, history = [], systemContext = "") => {
  const apiKey = "AIzaSyDqVpao9XYqZo0kQ7FXAqL2tVJCCZqxMg8"; // Adicione sua API key aqui
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`;

  let finalHistory = [...history];
  if (systemContext) {
    finalHistory = [
      { role: 'user', content: `--- SYSTEM / CONTEXTO (BRAIN) ---\n${systemContext}\n--- FIM DO CONTEXTO ---\n` },
      ...history.map(m => m.role === 'model' ? { ...m, role: 'model' } : { ...m, role: 'user' })
    ];
  }

  const contents = [
    ...finalHistory.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    })),
    { role: 'user', parts: [{ text: prompt }] }
  ];

  const payload = { contents };

  let delay = 1000;
  for (let i = 0; i < 3; i++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sem resposta.";
    } catch (error) {
      if (i === 2) return `Erro: ${error.message}`;
      await new Promise(r => setTimeout(r, delay));
      delay *= 2;
    }
  }
};

const generateId = () => Math.random().toString(36).substr(2, 9);

// Updated Models List
const MODELS = [
  { id: 'gemini', name: 'Gemini 2.0 Flash', icon: '⚡', color: 'text-blue-600' },
  { id: 'gemini-pro', name: 'Gemini Pro', icon: '🧠', color: 'text-purple-600' },
  { id: 'claude', name: 'Claude (Simulated)', icon: '🤖', color: 'text-orange-600' }
];

// --- Components ---

const BrainPanel = ({ isOpen, onClose, resources, onAddResource, onToggleResource, onDeleteResource, cacheStatus, onToggleCache }) => {
  const [newResTitle, setNewResTitle] = useState('');
  const [newResContent, setNewResContent] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const fileInputRef = useRef(null);

  const totalTokens = resources.filter(r => r.isActive).reduce((acc, r) => acc + estimateTokens(r.content), 0);

  const handleAdd = () => {
    if (!newResTitle.trim() || !newResContent.trim()) return;
    onAddResource({ title: newResTitle, content: newResContent, type: 'text' });
    setNewResTitle('');
    setNewResContent('');
    setIsAdding(false);
  };

  const handleFileSelect = async (e) => {
    const files = Array.from(e.target.files);
    for (const file of files) {
      let content = "";
      let type = 'file';
      if (file.name.endsWith('.md') || file.name.endsWith('.txt') || file.name.endsWith('.json')) {
        content = await file.text();
        type = 'text';
      } else if (file.name.endsWith('.pdf')) {
        content = "[PDF Content Simulated]";
        type = 'file';
      } else {
        content = "[Format not supported]";
      }
      onAddResource({ title: file.name, content: content, type: type });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (!isOpen) return null;

  return React.createElement('div', {
    className: "absolute right-0 top-16 bottom-0 w-80 bg-white/95 backdrop-blur-xl border-l border-gray-200 shadow-2xl z-50 flex flex-col font-sans"
  }, [
    React.createElement('div', {
      key: 'header',
      className: "p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50"
    }, [
      React.createElement('div', {
        key: 'title',
        className: "flex items-center gap-2 text-gray-800"
      }, [
        React.createElement('span', { key: 'icon', className: "text-indigo-600" }, '🧠'),
        React.createElement('h2', { key: 'text', className: "font-bold text-sm" }, 'Project Brain')
      ]),
      React.createElement('button', {
        key: 'close',
        onClick: onClose,
        className: "text-gray-400 hover:text-gray-600"
      }, '✕')
    ]),

    // Token & Cache Status Bar
    React.createElement('div', {
      key: 'status',
      className: "px-4 py-3 bg-indigo-50/50 border-b border-indigo-100 flex flex-col gap-2"
    }, [
      React.createElement('div', {
        key: 'tokens',
        className: "flex justify-between items-center"
      }, [
        React.createElement('div', {
          key: 'token-count',
          className: "flex items-center gap-1.5 text-indigo-700",
          title: "Estimated Tokens"
        }, [
          React.createElement('span', { key: 'icon' }, '🔢'),
          React.createElement('span', {
            key: 'count',
            className: "text-xs font-mono font-bold"
          }, `${totalTokens.toLocaleString()} toks`)
        ]),
        cacheStatus.isCached ?
          React.createElement('div', {
            key: 'cached',
            className: "flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full"
          }, '💾 CACHED') :
          React.createElement('div', {
            key: 'live',
            className: "flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full"
          }, '🔄 LIVE')
      ]),

      React.createElement('button', {
        key: 'cache-btn',
        onClick: onToggleCache,
        className: `w-full text-xs font-medium py-1.5 rounded border flex items-center justify-center gap-2 transition-colors ${cacheStatus.isCached ? 'bg-white border-gray-200 text-gray-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200' : 'bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700'}`
      }, cacheStatus.isCached ? 'Invalidar Cache (Reset)' : 'Criar Context Cache (Simular)'),

      React.createElement('p', {
        key: 'hint',
        className: "text-[9px] text-center text-gray-400 leading-tight"
      }, cacheStatus.isCached ? "Contexto congelado. IAs usarão o ID do cache." : "Contexto reenviado a cada mensagem.")
    ]),

    React.createElement('div', {
      key: 'content',
      className: "flex-1 overflow-y-auto p-4 space-y-3"
    }, [
      React.createElement('input', {
        key: 'file-input',
        type: 'file',
        ref: fileInputRef,
        onChange: handleFileSelect,
        className: "hidden",
        multiple: true,
        accept: ".md,.txt,.pdf,.json"
      }),

      resources.length === 0 && !isAdding ?
        React.createElement('div', {
          key: 'empty',
          className: "text-center py-8 text-gray-400"
        }, React.createElement('p', { className: "text-xs" }, 'Vazio.')) : null,

      ...resources.map(res =>
        React.createElement('div', {
          key: res.id,
          className: `group relative p-3 rounded-lg border transition-all ${res.isActive ? 'bg-white border-indigo-100 shadow-sm ring-1 ring-indigo-50' : 'bg-gray-50 border-gray-100 opacity-60 grayscale'}`
        }, [
          React.createElement('div', {
            key: 'header',
            className: "flex items-start justify-between mb-2"
          }, [
            React.createElement('div', {
              key: 'title',
              className: "flex items-center gap-2 overflow-hidden"
            }, [
              React.createElement('span', { key: 'icon', className: res.type === 'file' ? "text-orange-500" : "text-blue-500" }, res.type === 'file' ? '📄' : '📝'),
              React.createElement('span', {
                key: 'name',
                className: "text-xs font-medium truncate text-gray-700",
                title: res.title
              }, res.title)
            ]),
            React.createElement('div', {
              key: 'actions',
              className: "flex items-center gap-2"
            }, [
              React.createElement('input', {
                key: 'checkbox',
                type: 'checkbox',
                checked: res.isActive,
                onChange: () => onToggleResource(res.id),
                className: "accent-indigo-600 cursor-pointer"
              }),
              React.createElement('button', {
                key: 'delete',
                onClick: () => onDeleteResource(res.id),
                className: "opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-500"
              }, '🗑️')
            ])
          ]),
          React.createElement('div', {
            key: 'preview',
            className: "text-[10px] text-gray-400 line-clamp-3 font-mono bg-gray-50 p-1.5 rounded border border-gray-100"
          }, `${res.content.substring(0, 100)}...`)
        ])
      ),

      React.createElement('div', {
        key: 'add-buttons',
        className: "grid grid-cols-2 gap-2 mt-4"
      }, [
        React.createElement('button', {
          key: 'text',
          onClick: () => setIsAdding(true),
          className: "flex flex-col items-center gap-1 p-3 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-gray-500 text-xs hover:border-indigo-400 hover:text-indigo-600 transition-all"
        }, ['➕ Texto']),
        React.createElement('button', {
          key: 'upload',
          onClick: () => fileInputRef.current?.click(),
          className: "flex flex-col items-center gap-1 p-3 border border-dashed border-gray-300 rounded-lg hover:bg-gray-50 text-gray-500 text-xs hover:border-indigo-400 hover:text-indigo-600 transition-all"
        }, ['☁️ Upload'])
      ]),

      isAdding ? React.createElement('div', {
        key: 'form',
        className: "bg-white p-3 rounded-lg border border-indigo-100 shadow-lg mt-2 space-y-2"
      }, [
        React.createElement('input', {
          key: 'title-input',
          className: "w-full text-xs p-2 border border-gray-200 rounded focus:border-indigo-500 outline-none font-medium",
          placeholder: "Título...",
          value: newResTitle,
          onChange: e => setNewResTitle(e.target.value),
          autoFocus: true
        }),
        React.createElement('textarea', {
          key: 'content-input',
          className: "w-full text-xs p-2 border border-gray-200 rounded h-32 focus:border-indigo-500 outline-none resize-none",
          placeholder: "Conteúdo...",
          value: newResContent,
          onChange: e => setNewResContent(e.target.value)
        }),
        React.createElement('div', {
          key: 'buttons',
          className: "flex gap-2"
        }, [
          React.createElement('button', {
            key: 'cancel',
            onClick: () => setIsAdding(false),
            className: "flex-1 bg-gray-100 text-gray-600 text-xs py-1.5 rounded hover:bg-gray-200"
          }, 'Cancelar'),
          React.createElement('button', {
            key: 'save',
            onClick: handleAdd,
            className: "flex-1 bg-black text-white text-xs py-1.5 rounded hover:bg-gray-800"
          }, 'Salvar')
        ])
      ]) : null
    ])
  ]);
};

const NoteEditor = ({ content, onChange, onAiExpand, onDragStart, onDelete, nodeId }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const editorRef = useRef(null);

  const handleMagicClick = async () => {
    if (!editorRef.current) return;
    setIsGenerating(true);
    await onAiExpand(editorRef.current.innerText);
    setIsGenerating(false);
  };

  return React.createElement('div', {
    className: "flex flex-col h-full bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100"
  }, [
    React.createElement('div', {
      key: 'header',
      className: "flex items-center justify-between p-3 border-b border-gray-50 cursor-grab active:cursor-grabbing select-none bg-gray-50/30",
      onMouseDown: (e) => onDragStart(e, nodeId)
    }, [
      React.createElement('div', {
        key: 'title',
        className: "flex items-center gap-2"
      }, [
        React.createElement('div', { key: 'dot', className: "w-3 h-3 rounded-full bg-yellow-400" }),
        React.createElement('span', { key: 'label', className: "text-xs font-semibold text-gray-500 uppercase tracking-wide" }, 'Nota')
      ]),
      React.createElement('div', {
        key: 'actions',
        className: "flex items-center gap-2"
      }, [
        React.createElement('button', {
          key: 'ai',
          onClick: handleMagicClick,
          className: "text-xs font-medium text-purple-600 flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-full hover:bg-purple-100"
        }, [
          React.createElement('span', { key: 'icon' }, isGenerating ? '⏳' : '✨'),
          ' AI'
        ]),
        React.createElement('button', {
          key: 'delete',
          onMouseDown: (e) => e.stopPropagation(),
          onClick: () => onDelete(nodeId),
          className: "text-gray-300 hover:text-red-500 transition-colors"
        }, '✕')
      ])
    ]),
    React.createElement('div', {
      key: 'editor',
      ref: editorRef,
      className: "flex-1 p-6 outline-none overflow-y-auto prose prose-sm max-w-none font-serif",
      contentEditable: true,
      suppressContentEditableWarning: true,
      onInput: (e) => onChange(e.currentTarget.innerHTML),
      dangerouslySetInnerHTML: { __html: content }
    })
  ]);
};

const ChatBox = ({ node, onSendMessage, onBranchFromText, onDelete, isSelected, onSelect, activeResources = [], onDragStart, cacheStatus }) => {
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState(node.data.model || 'gemini');
  const [selectionPopup, setSelectionPopup] = useState(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [node.data.messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(node.id, input, selectedModel);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || !messagesContainerRef.current) {
      setSelectionPopup(null);
      return;
    }
    if (!messagesContainerRef.current.contains(selection.anchorNode)) return;
    const text = selection.toString().trim();
    if (text.length < 2) return;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const containerRect = messagesContainerRef.current.getBoundingClientRect();
    setSelectionPopup({
      x: rect.left - containerRect.left + (rect.width / 2),
      y: rect.top - containerRect.top - 10,
      text
    });
  };

  const currentModel = MODELS.find(m => m.id === selectedModel) || MODELS[0];

  return React.createElement('div', {
    className: `flex flex-col h-full bg-white rounded-2xl transition-all duration-300 ${isSelected ? 'shadow-2xl ring-2 ring-black/5 transform -translate-y-1' : 'shadow-xl border border-gray-100/50'}`,
    onClick: (e) => {
      if (e.shiftKey) {
        e.stopPropagation();
        onSelect(node.id);
      }
    }
  }, [
    React.createElement('div', {
      key: 'header',
      className: "flex items-center justify-between px-5 py-4 handle cursor-grab active:cursor-grabbing select-none",
      onMouseDown: (e) => onDragStart(e, node.id)
    }, [
      React.createElement('div', {
        key: 'model',
        className: "flex items-center gap-2 group relative"
      }, [
        React.createElement('div', {
          key: 'icon',
          className: `text-gray-400 group-hover:${currentModel.color} transition-colors`
        }, currentModel.icon),
        React.createElement('select', {
          key: 'select',
          value: selectedModel,
          onChange: (e) => setSelectedModel(e.target.value),
          onMouseDown: (e) => e.stopPropagation(),
          className: "absolute inset-0 opacity-0 cursor-pointer"
        }, MODELS.map(m => React.createElement('option', { key: m.id, value: m.id }, m.name))),
        React.createElement('span', {
          key: 'name',
          className: "text-xs font-bold text-gray-400 uppercase tracking-widest group-hover:text-gray-600 transition-colors cursor-pointer"
        }, currentModel.name)
      ]),
      React.createElement('button', {
        key: 'delete',
        onMouseDown: (e) => e.stopPropagation(),
        onClick: () => onDelete(node.id),
        className: "text-gray-300 hover:text-red-500 transition-colors"
      }, '✕')
    ]),

    React.createElement('div', {
      key: 'messages',
      ref: messagesContainerRef,
      className: "flex-1 overflow-y-auto px-5 space-y-6 scrollbar-hide pb-4",
      onMouseDown: (e) => e.stopPropagation(),
      onMouseUp: handleMouseUp
    }, [
      node.data.messages.length === 0 ? React.createElement('div', {
        key: 'empty',
        className: "h-full flex flex-col items-center justify-center text-gray-300 opacity-50 select-none pointer-events-none"
      }, [
        React.createElement('span', { key: 'icon', style: { fontSize: '32px' } }, '💬'),
        React.createElement('p', { key: 'text', className: "text-xs mt-2 font-medium" }, 'Start a thread')
      ]) : null,

      ...node.data.messages.map((msg) =>
        React.createElement('div', {
          key: msg.id,
          className: `flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`
        }, msg.role === 'user' ?
          React.createElement('div', {
            className: "bg-black text-white px-4 py-2.5 rounded-2xl rounded-tr-sm max-w-[90%] text-sm font-medium leading-relaxed shadow-sm"
          }, msg.content) :
          React.createElement('div', {
            className: "text-gray-800 max-w-full text-sm leading-7 w-full pl-1"
          }, renderMarkdown(msg.content))
        )
      ),

      node.data.isTyping ? React.createElement('div', {
        key: 'typing',
        className: "flex items-center gap-2 pl-1 opacity-50"
      }, [
        React.createElement('div', { key: 'dot', className: "w-2 h-2 bg-gray-400 rounded-full animate-pulse" }),
        React.createElement('span', { key: 'text', className: "text-xs font-medium text-gray-400 tracking-wide" }, 'AI is thinking...')
      ]) : null,

      selectionPopup ? React.createElement('div', {
        key: 'selection-popup',
        className: "absolute z-50 transform -translate-x-1/2 -translate-y-full pb-2",
        style: { top: selectionPopup.y, left: selectionPopup.x }
      }, React.createElement('button', {
        onClick: (e) => {
          e.stopPropagation();
          onBranchFromText(node.id, selectionPopup.text);
          setSelectionPopup(null);
          window.getSelection().removeAllRanges();
        },
        className: "flex items-center gap-2 bg-black text-white px-3 py-1.5 rounded-full shadow-xl hover:scale-105 transition-transform text-xs font-bold"
      }, ['🔀 Branch'])) : null,

      React.createElement('div', { key: 'end', ref: messagesEndRef })
    ]),

    React.createElement('form', {
      key: 'input-form',
      onSubmit: handleSubmit,
      className: "p-4 pt-2",
      onMouseDown: (e) => e.stopPropagation()
    }, [
      activeResources.length > 0 ? React.createElement('div', {
        key: 'context-indicator',
        className: "flex items-center justify-between px-2 mb-2"
      }, cacheStatus.isCached ?
        React.createElement('div', {
          className: "flex items-center gap-1.5 text-[10px] text-emerald-600 font-semibold uppercase tracking-wider opacity-90"
        }, `💾 Context Cached (${cacheStatus.tokenCount}t)`) :
        React.createElement('div', {
          className: "flex items-center gap-1.5 text-[10px] text-amber-500 font-semibold uppercase tracking-wider opacity-80"
        }, `☁️ Uploading Context (${activeResources.length} items)`)
      ) : null,

      React.createElement('div', {
        key: 'input-container',
        className: "relative flex items-end bg-gray-50 rounded-xl focus-within:ring-2 focus-within:ring-black/5 transition-all"
      }, [
        React.createElement('textarea', {
          key: 'textarea',
          ref: textareaRef,
          rows: 1,
          value: input,
          onChange: handleInput,
          onKeyDown: handleKeyDown,
          placeholder: "Ask anything...",
          className: "w-full bg-transparent text-sm text-gray-800 placeholder:text-gray-400 px-4 py-3 rounded-xl focus:outline-none resize-none max-h-[120px] scrollbar-hide",
          style: { minHeight: '44px' }
        }),
        React.createElement('button', {
          key: 'submit',
          type: 'submit',
          disabled: !input.trim() || node.data.isTyping,
          className: "absolute right-2 bottom-2 p-1.5 bg-white rounded-lg text-black shadow-sm hover:bg-gray-100 disabled:opacity-0 transition-all duration-200"
        }, '↩️')
      ])
    ])
  ]);
};

// --- Main App ---

function NarrativeFlow() {
  const [nodes, setNodes] = useState([
    { id: 'root', type: 'chat', x: window.innerWidth/2 - 180, y: 100, width: 360, height: 550, data: { messages: [], model: 'gemini', isTyping: false } }
  ]);
  const [edges, setEdges] = useState([]);
  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const [selectedNodeIds, setSelectedNodeIds] = useState(new Set());
  const [isBrainOpen, setIsBrainOpen] = useState(false);
  const [brainResources, setBrainResources] = useState([]);

  // Cache State
  const [cacheStatus, setCacheStatus] = useState({ isCached: false, tokenCount: 0, cacheId: null });

  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [draggedNode, setDraggedNode] = useState(null);
  const [resizingNode, setResizingNode] = useState(null);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  const addNode = (type, position = { x: 450, y: 100 }, initialData = {}) => {
    const newNode = {
      id: generateId(),
      type,
      x: position.x,
      y: position.y,
      width: type === 'chat' ? 360 : 320,
      height: type === 'chat' ? 550 : 320,
      data: type === 'chat' ?
        { messages: [], model: 'gemini', isTyping: false, ...initialData } :
        type === 'note' ?
          { content: '<h1>Draft</h1><p>Start writing...</p>', ...initialData } :
          { fileName: 'doc.pdf', fileType: 'PDF', ...initialData }
    };
    setNodes(prev => [...prev, newNode]);
    return newNode;
  };

  const deleteNode = (id) => {
    setNodes(prev => prev.filter(n => n.id !== id));
    setEdges(prev => prev.filter(e => e.from !== id && e.to !== id));
    setSelectedNodeIds(prev => {
      const s = new Set(prev);
      s.delete(id);
      return s;
    });
  };

  // BRAIN LOGIC
  const handleAddResource = (r) => {
    setBrainResources(prev => [...prev, { id: generateId(), ...r, isActive: true }]);
    setCacheStatus(prev => ({ ...prev, isCached: false }));
  };

  const handleToggleResource = (id) => {
    setBrainResources(prev => prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
    setCacheStatus(prev => ({ ...prev, isCached: false }));
  };

  const handleDeleteResource = (id) => {
    setBrainResources(prev => prev.filter(r => r.id !== id));
    setCacheStatus(prev => ({ ...prev, isCached: false }));
  };

  const onToggleCache = () => {
    if (cacheStatus.isCached) {
      setCacheStatus({ isCached: false, tokenCount: 0, cacheId: null });
    } else {
      const totalTokens = brainResources.filter(r => r.isActive).reduce((acc, r) => acc + estimateTokens(r.content), 0);
      setCacheStatus({ isCached: true, tokenCount: totalTokens, cacheId: `cache_${generateId()}` });
    }
  };

  const getBrainContext = () => brainResources.filter(r => r.isActive).map(r => `[FONTE: ${r.title}]\n${r.content}`).join('\n\n');

  // CHAT LOGIC
  const handleSendMessage = async (nodeId, text, modelId) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? {
      ...n,
      data: {
        ...n.data,
        messages: [...n.data.messages, { id: generateId(), role: 'user', content: text }],
        isTyping: true,
        model: modelId
      }
    } : n));

    let responseText = "";

    if (modelId === 'gemini' || modelId === 'gemini-pro') {
      const node = nodes.find(n => n.id === nodeId);
      const history = node ? [...node.data.messages] : [];
      const cleanHistory = history.filter(m => m.role === 'user' || m.role === 'model');
      responseText = await callGeminiAPI(text, cleanHistory, getBrainContext());
    } else {
      await new Promise(r => setTimeout(r, 1500));
      responseText = "AI Response simulated (Claude mode).";
    }

    setNodes(prev => prev.map(n => n.id === nodeId ? {
      ...n,
      data: {
        ...n.data,
        messages: [...n.data.messages, { id: generateId(), role: 'model', content: responseText }],
        isTyping: false
      }
    } : n));
  };

  const handleNoteExpand = async (nodeId, currentText) => {
    const prompt = `Expand this text:\n${getBrainContext()}\n\n"${currentText}"`;
    const expansion = await callGeminiAPI(prompt, []);
    setNodes(prev => prev.map(n => n.id === nodeId ? {
      ...n,
      data: {
        ...n.data,
        content: n.data.content + "<br/><br/>" + expansion.replace(/\n/g, '<br/>')
      }
    } : n));
  };

  const handleBranchFromText = (sourceNodeId, selectedText) => {
    const sourceNode = nodes.find(n => n.id === sourceNodeId);
    if (!sourceNode) return;
    const newNode = addNode('chat', { x: sourceNode.x + 420, y: sourceNode.y });
    setEdges(prev => [...prev, { id: generateId(), from: sourceNodeId, to: newNode.id }]);
    setNodes(prev => prev.map(n => n.id === newNode.id ? {
      ...n,
      data: {
        ...n.data,
        messages: [{
          id: generateId(),
          role: 'model',
          content: `Branching from: **"${selectedText}"**\n\nHow can I assist?`
        }]
      }
    } : n));
  };

  const handleMouseDown = (e) => {
    if (e.target === canvasRef.current) {
      setIsDraggingCanvas(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
      if (!e.shiftKey) setSelectedNodeIds(new Set());
    }
  };

  const handleNodeDragStart = (e, nodeId) => {
    e.stopPropagation();
    if (e.shiftKey) {
      let s = new Set(selectedNodeIds);
      if (s.has(nodeId)) s.delete(nodeId);
      else s.add(nodeId);
      setSelectedNodeIds(s);
    } else {
      setDraggedNode(nodeId);
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleResizeMouseDown = (e, nodeId) => {
    e.stopPropagation();
    setResizingNode(nodeId);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    const dx = e.clientX - lastMousePos.x;
    const dy = e.clientY - lastMousePos.y;
    setLastMousePos({ x: e.clientX, y: e.clientY });

    if (isDraggingCanvas) {
      setTransform(p => ({ ...p, x: p.x + dx, y: p.y + dy }));
    } else if (resizingNode) {
      const zDx = dx / transform.k;
      const zDy = dy / transform.k;
      setNodes(prev => prev.map(n => n.id === resizingNode ? {
        ...n,
        width: Math.max(300, n.width + zDx),
        height: Math.max(300, n.height + zDy)
      } : n));
    } else if (draggedNode) {
      setNodes(p => p.map(n => n.id === draggedNode ? {
        ...n,
        x: n.x + (dx / transform.k),
        y: n.y + (dy / transform.k)
      } : n));
    }
  };

  const handleMouseUp = () => {
    setIsDraggingCanvas(false);
    setDraggedNode(null);
    setResizingNode(null);
  };

  const handleWheel = useCallback((e) => {
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey) {
      const s = Math.min(Math.max(0.2, transform.k - e.deltaY * 0.002), 3);
      setTransform(p => ({ ...p, k: s }));
    } else {
      setTransform(p => ({ ...p, x: p.x - e.deltaX, y: p.y - e.deltaY }));
    }
  }, [transform.k]);

  const getEdgePath = (from, to) => {
    if (!from || !to) return '';
    const sx = from.x + from.width;
    const sy = from.y + 100;
    const ex = to.x;
    const ey = to.y + 100;
    return `M ${sx} ${sy} C ${sx + 150} ${sy}, ${ex - 150} ${ey}, ${ex} ${ey}`;
  };

  return React.createElement('div', {
    className: "w-full h-screen bg-[#F3F4F6] flex flex-col overflow-hidden font-sans text-gray-900 selection:bg-indigo-100 selection:text-indigo-900"
  }, [
    React.createElement('div', {
      key: 'header',
      className: "h-14 bg-white/80 backdrop-blur-md border-b border-gray-200/50 flex items-center justify-between px-6 fixed w-full top-0 z-50"
    }, [
      React.createElement('div', {
        key: 'logo',
        className: "flex items-center gap-3"
      }, [
        React.createElement('div', {
          key: 'icon',
          className: "w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white"
        }, '🔀'),
        React.createElement('h1', {
          key: 'title',
          className: "font-bold text-sm tracking-tight"
        }, ['Narrative Flow ', React.createElement('span', { key: 'subtitle', className: "text-gray-400 font-normal" }, '/ Pro')])
      ]),
      React.createElement('div', {
        key: 'actions',
        className: "flex items-center gap-2"
      }, [
        React.createElement('button', {
          key: 'chat',
          onClick: () => addNode('chat'),
          className: "p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600",
          title: "New Chat"
        }, '💬'),
        React.createElement('button', {
          key: 'note',
          onClick: () => addNode('note'),
          className: "p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600",
          title: "New Note"
        }, '📝'),
        React.createElement('div', { key: 'divider', className: "h-4 w-px bg-gray-300 mx-2" }),
        React.createElement('button', {
          key: 'brain',
          onClick: () => setIsBrainOpen(!isBrainOpen),
          className: `p-2 rounded-lg transition-colors ${isBrainOpen ? 'bg-indigo-50 text-indigo-600' : 'hover:bg-gray-100 text-gray-600'}`,
          title: "Brain"
        }, [
          React.createElement('div', { key: 'container', className: "relative" }, [
            React.createElement('span', { key: 'icon' }, '🧠'),
            brainResources.filter(r => r.isActive).length > 0 ?
              React.createElement('span', {
                key: 'badge',
                className: "absolute -top-1 -right-1 w-2 h-2 bg-indigo-500 rounded-full"
              }) : null
          ])
        ])
      ])
    ]),

    React.createElement(BrainPanel, {
      key: 'brain-panel',
      isOpen: isBrainOpen,
      onClose: () => setIsBrainOpen(false),
      resources: brainResources,
      onAddResource: handleAddResource,
      onToggleResource: handleToggleResource,
      onDeleteResource: handleDeleteResource,
      cacheStatus: cacheStatus,
      onToggleCache: onToggleCache
    }),

    React.createElement('div', {
      key: 'canvas',
      ref: canvasRef,
      className: "flex-1 relative overflow-hidden bg-[#f0f0f0] cursor-grab active:cursor-grabbing",
      onMouseDown: handleMouseDown,
      onMouseMove: handleMouseMove,
      onMouseUp: handleMouseUp,
      onMouseLeave: handleMouseUp,
      onWheel: handleWheel,
      style: {
        marginTop: '56px',
        backgroundImage: 'radial-gradient(#d4d4d4 1px, transparent 1px)',
        backgroundSize: '20px 20px'
      }
    }, React.createElement('div', {
      className: "absolute origin-top-left transition-transform duration-75 ease-out will-change-transform",
      style: { transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})` }
    }, [
      React.createElement('svg', {
        key: 'edges',
        className: "absolute top-0 left-0 w-[10000px] h-[10000px] pointer-events-none overflow-visible z-0"
      }, edges.map(e => {
        const f = nodes.find(n => n.id === e.from);
        const t = nodes.find(n => n.id === e.to);
        return React.createElement('path', {
          key: e.id,
          d: getEdgePath(f, t),
          stroke: "#d4d4d4",
          strokeWidth: "2",
          fill: "none",
          className: "transition-all"
        });
      })),

      ...nodes.map(node =>
        React.createElement('div', {
          key: node.id,
          className: "absolute flex flex-col group",
          style: {
            transform: `translate(${node.x}px, ${node.y}px)`,
            width: node.width,
            height: node.height,
            zIndex: draggedNode === node.id ? 100 : 1
          }
        }, [
          React.createElement('div', {
            key: 'resize-handle',
            className: "absolute bottom-0 right-0 w-6 h-6 cursor-se-resize z-20 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-1",
            onMouseDown: (e) => handleResizeMouseDown(e, node.id)
          }, React.createElement('div', {
            className: "w-2 h-2 border-r-2 border-b-2 border-gray-300"
          })),
          React.createElement('div', {
            key: 'content',
            className: "w-full h-full relative z-0"
          }, node.type === 'chat' ?
            React.createElement(ChatBox, {
              node: node,
              onSendMessage: handleSendMessage,
              onBranchFromText: handleBranchFromText,
              onDelete: deleteNode,
              isSelected: selectedNodeIds.has(node.id),
              onSelect: (id) => {
                setSelectedNodeIds(prev => {
                  const s = new Set(prev);
                  if (s.has(id)) s.delete(id);
                  else s.add(id);
                  return s;
                });
              },
              activeResources: brainResources.filter(r => r.isActive),
              onDragStart: handleNodeDragStart,
              cacheStatus: cacheStatus
            }) :
            node.type === 'note' ?
              React.createElement(NoteEditor, {
                content: node.data.content,
                onChange: (h) => setNodes(p => p.map(n => n.id === node.id ? {
                  ...n,
                  data: { ...n.data, content: h }
                } : n)),
                onAiExpand: (t) => handleNoteExpand(node.id, t),
                onDragStart: handleNodeDragStart,
                onDelete: deleteNode,
                nodeId: node.id
              }) : null
          )
        ])
      )
    ]))
  ]);
}

ReactDOM.render(React.createElement(NarrativeFlow), document.getElementById('root'));
