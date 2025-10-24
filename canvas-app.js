// ============================================================================
// CREATIVE CANVAS APP - Interactive Canvas for Creative Management
// ============================================================================

// Global State
let state = {
    cards: [],
    connections: [],
    selectedCardId: null,
    contextMenuCardId: null,
    canvas: {
        x: -4500,
        y: -4500,
        scale: 1,
        isDragging: false,
        startX: 0,
        startY: 0
    },
    draggedCard: null,
    filters: {
        search: '',
        status: ['active', 'paused', 'completed', 'archived'],
        copywriters: ['Maria Silva', 'João Santos', 'Ana Costa'],
        tags: ['Vídeo', 'Carrossel', 'Imagem Estática'],
        highCTR: false,
        lowCPC: false
    }
};

// Sample Data
const SAMPLE_CARDS = [
    {
        id: 'CRT-001',
        title: 'Promoção Black Friday - Vídeo Principal',
        copywriter: 'Maria Silva',
        status: 'active',
        x: 100,
        y: 100,
        ctr: 4.2,
        cpc: 1.85,
        tags: ['Vídeo', 'Promoção'],
        connections: ['CRT-002']
    },
    {
        id: 'CRT-002',
        title: 'Variação A - Teste de Copy',
        copywriter: 'Maria Silva',
        status: 'active',
        x: 450,
        y: 100,
        ctr: 3.8,
        cpc: 2.10,
        tags: ['Vídeo', 'Teste A/B'],
        connections: []
    },
    {
        id: 'CRT-003',
        title: 'Carrossel Produtos Verão',
        copywriter: 'João Santos',
        status: 'paused',
        x: 100,
        y: 450,
        ctr: 2.5,
        cpc: 2.45,
        tags: ['Carrossel', 'Sazonal'],
        connections: ['CRT-004']
    },
    {
        id: 'CRT-004',
        title: 'Imagem Estática - CTA Forte',
        copywriter: 'Ana Costa',
        status: 'completed',
        x: 450,
        y: 450,
        ctr: 5.1,
        cpc: 1.52,
        tags: ['Imagem Estática', 'Conversão'],
        connections: []
    },
    {
        id: 'CRT-005',
        title: 'Lançamento Produto Novo',
        copywriter: 'João Santos',
        status: 'active',
        x: 800,
        y: 250,
        ctr: 3.2,
        cpc: 1.95,
        tags: ['Vídeo', 'Lançamento'],
        connections: ['CRT-006']
    },
    {
        id: 'CRT-006',
        title: 'Remarketing - Usuários Carrinho',
        copywriter: 'Maria Silva',
        status: 'active',
        x: 1150,
        y: 250,
        ctr: 4.8,
        cpc: 1.68,
        tags: ['Imagem Estática', 'Remarketing'],
        connections: []
    },
    {
        id: 'CRT-007',
        title: 'Story Instagram - Oferta Flash',
        copywriter: 'Ana Costa',
        status: 'paused',
        x: 800,
        y: 600,
        ctr: 2.1,
        cpc: 3.20,
        tags: ['Vídeo', 'Stories'],
        connections: []
    },
    {
        id: 'CRT-008',
        title: 'Feed - Depoimentos Clientes',
        copywriter: 'Maria Silva',
        status: 'completed',
        x: 100,
        y: 800,
        ctr: 3.5,
        cpc: 2.05,
        tags: ['Carrossel', 'Social Proof'],
        connections: []
    }
];

// ============================================================================
// INITIALIZATION
// ============================================================================

function init() {
    // Load data from localStorage or use sample data
    const savedCards = localStorage.getItem('creative-canvas-cards');
    const savedConnections = localStorage.getItem('creative-canvas-connections');

    if (savedCards) {
        state.cards = JSON.parse(savedCards);
    } else {
        state.cards = [...SAMPLE_CARDS];
        saveData();
    }

    if (savedConnections) {
        state.connections = JSON.parse(savedConnections);
    }

    // Initialize canvas
    setupCanvas();
    renderCards();
    updateMinimap();

    // Setup event listeners
    setupEventListeners();

    console.log('✅ Creative Canvas initialized');
}

function setupCanvas() {
    const canvas = document.getElementById('canvas');
    const container = document.getElementById('canvasContainer');

    // Center canvas on startup
    updateCanvasTransform();
}

function setupEventListeners() {
    const container = document.getElementById('canvasContainer');

    // Canvas panning
    container.addEventListener('mousedown', handleCanvasMouseDown);
    document.addEventListener('mousemove', handleCanvasMouseMove);
    document.addEventListener('mouseup', handleCanvasMouseUp);

    // Zoom with mouse wheel
    container.addEventListener('wheel', handleWheel, { passive: false });

    // Context menu
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('click', hideContextMenu);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboard);
}

// ============================================================================
// CANVAS RENDERING
// ============================================================================

function renderCards() {
    const canvas = document.getElementById('canvas');

    // Clear existing cards (keep grid)
    const existingCards = canvas.querySelectorAll('.card-node');
    existingCards.forEach(card => card.remove());

    // Filter cards
    const filteredCards = getFilteredCards();

    // Render each card
    filteredCards.forEach(card => {
        const cardElement = createCardElement(card);
        canvas.appendChild(cardElement);
    });

    // Render connections
    renderConnections();
}

function createCardElement(card) {
    const div = document.createElement('div');
    div.className = 'card-node';
    if (state.selectedCardId === card.id) {
        div.classList.add('selected');
    }
    div.style.left = card.x + 'px';
    div.style.top = card.y + 'px';
    div.dataset.cardId = card.id;

    const statusClass = card.status;
    const ctrClass = card.ctr > 3 ? 'positive' : '';
    const cpcClass = card.cpc < 2 ? 'positive' : 'negative';

    div.innerHTML = `
        <div class="card-header">
            <div class="card-id">${card.id}</div>
            <div class="card-status ${statusClass}">${getStatusLabel(card.status)}</div>
        </div>

        <div class="card-preview">
            📸 Preview
        </div>

        <div class="card-title">${card.title}</div>

        <div class="card-copywriter">
            👤 ${card.copywriter}
        </div>

        <div class="card-metrics">
            <div class="metric">
                <div class="metric-label">CTR</div>
                <div class="metric-value ${ctrClass}">${card.ctr}%</div>
            </div>
            <div class="metric">
                <div class="metric-label">CPC</div>
                <div class="metric-value ${cpcClass}">R$${card.cpc.toFixed(2)}</div>
            </div>
        </div>

        <div class="card-tags">
            ${card.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
        </div>

        <div class="card-connections">
            <button class="connection-btn" onclick="viewDetails('${card.id}')">Ver Detalhes</button>
        </div>
    `;

    // Add drag handlers
    div.addEventListener('mousedown', (e) => handleCardMouseDown(e, card.id));
    div.addEventListener('dblclick', () => viewDetails(card.id));

    return div;
}

function renderConnections() {
    const svg = document.getElementById('connectionsSvg');
    svg.innerHTML = '';

    state.cards.forEach(card => {
        if (card.connections && card.connections.length > 0) {
            card.connections.forEach(targetId => {
                const targetCard = state.cards.find(c => c.id === targetId);
                if (targetCard) {
                    drawConnection(card, targetCard);
                }
            });
        }
    });
}

function drawConnection(fromCard, toCard) {
    const svg = document.getElementById('connectionsSvg');

    // Calculate positions (center of cards)
    const fromX = fromCard.x + 140; // Half of card width
    const fromY = fromCard.y + 200; // Approximate center
    const toX = toCard.x + 140;
    const toY = toCard.y + 200;

    // Create curved path
    const midX = (fromX + toX) / 2;
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const d = `M ${fromX} ${fromY} Q ${midX} ${fromY}, ${midX} ${(fromY + toY) / 2} T ${toX} ${toY}`;

    path.setAttribute('d', d);
    path.setAttribute('stroke', '#4a9eff');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    path.setAttribute('opacity', '0.6');

    svg.appendChild(path);
}

function getStatusLabel(status) {
    const labels = {
        active: 'Ativo',
        paused: 'Pausado',
        completed: 'Finalizado',
        archived: 'Arquivado'
    };
    return labels[status] || status;
}

// ============================================================================
// CANVAS INTERACTION
// ============================================================================

function handleCanvasMouseDown(e) {
    // Only pan if clicking on container or canvas, not on cards
    if (e.target.id === 'canvasContainer' || e.target.id === 'canvas' || e.target.classList.contains('grid')) {
        state.canvas.isDragging = true;
        state.canvas.startX = e.clientX - state.canvas.x;
        state.canvas.startY = e.clientY - state.canvas.y;
        document.getElementById('canvasContainer').classList.add('grabbing');
    }
}

function handleCanvasMouseMove(e) {
    if (state.canvas.isDragging) {
        state.canvas.x = e.clientX - state.canvas.startX;
        state.canvas.y = e.clientY - state.canvas.startY;
        updateCanvasTransform();
        updateMinimap();
    }

    if (state.draggedCard) {
        const card = state.cards.find(c => c.id === state.draggedCard.id);
        if (card) {
            const scale = state.canvas.scale;
            card.x = (e.clientX - state.draggedCard.offsetX - state.canvas.x) / scale;
            card.y = (e.clientY - state.draggedCard.offsetY - state.canvas.y) / scale;

            const cardElement = document.querySelector(`[data-card-id="${card.id}"]`);
            if (cardElement) {
                cardElement.style.left = card.x + 'px';
                cardElement.style.top = card.y + 'px';
            }

            renderConnections();
            updateMinimap();
        }
    }
}

function handleCanvasMouseUp(e) {
    if (state.canvas.isDragging) {
        state.canvas.isDragging = false;
        document.getElementById('canvasContainer').classList.remove('grabbing');
    }

    if (state.draggedCard) {
        const cardElement = document.querySelector(`[data-card-id="${state.draggedCard.id}"]`);
        if (cardElement) {
            cardElement.classList.remove('dragging');
        }
        state.draggedCard = null;
        saveData();
    }
}

function handleCardMouseDown(e, cardId) {
    e.stopPropagation();

    // Select card
    state.selectedCardId = cardId;

    // Update visual selection
    document.querySelectorAll('.card-node').forEach(card => {
        card.classList.remove('selected');
    });
    e.currentTarget.classList.add('selected');

    // Start dragging
    const card = state.cards.find(c => c.id === cardId);
    const rect = e.currentTarget.getBoundingClientRect();

    state.draggedCard = {
        id: cardId,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top
    };

    e.currentTarget.classList.add('dragging');
}

function updateCanvasTransform() {
    const canvas = document.getElementById('canvas');
    canvas.style.transform = `translate(${state.canvas.x}px, ${state.canvas.y}px) scale(${state.canvas.scale})`;
}

// ============================================================================
// ZOOM CONTROLS
// ============================================================================

function handleWheel(e) {
    e.preventDefault();

    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const newScale = Math.max(0.1, Math.min(2, state.canvas.scale + delta));

    if (newScale !== state.canvas.scale) {
        const rect = document.getElementById('canvasContainer').getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Zoom towards mouse position
        const scaleFactor = newScale / state.canvas.scale;
        state.canvas.x = mouseX - (mouseX - state.canvas.x) * scaleFactor;
        state.canvas.y = mouseY - (mouseY - state.canvas.y) * scaleFactor;
        state.canvas.scale = newScale;

        updateCanvasTransform();
        updateZoomLevel();
        updateMinimap();
    }
}

function zoomIn() {
    const newScale = Math.min(2, state.canvas.scale + 0.1);
    state.canvas.scale = newScale;
    updateCanvasTransform();
    updateZoomLevel();
    updateMinimap();
}

function zoomOut() {
    const newScale = Math.max(0.1, state.canvas.scale - 0.1);
    state.canvas.scale = newScale;
    updateCanvasTransform();
    updateZoomLevel();
    updateMinimap();
}

function resetZoom() {
    state.canvas.scale = 1;
    updateCanvasTransform();
    updateZoomLevel();
    updateMinimap();
}

function updateZoomLevel() {
    document.getElementById('zoomLevel').textContent = Math.round(state.canvas.scale * 100) + '%';
}

// ============================================================================
// MINIMAP
// ============================================================================

function updateMinimap() {
    const canvas = document.getElementById('minimapCanvas');
    const ctx = canvas.getContext('2d');

    // Set canvas size
    canvas.width = 200;
    canvas.height = 150;

    // Clear
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw cards
    const scaleX = canvas.width / 10000;
    const scaleY = canvas.height / 10000;

    state.cards.forEach(card => {
        ctx.fillStyle = '#4a9eff';
        ctx.fillRect(
            card.x * scaleX,
            card.y * scaleY,
            280 * scaleX,
            400 * scaleY
        );
    });

    // Draw viewport
    const viewport = document.getElementById('minimapViewport');
    const containerWidth = window.innerWidth;
    const containerHeight = window.innerHeight - 60; // Minus toolbar

    const viewportWidth = (containerWidth / state.canvas.scale) * scaleX;
    const viewportHeight = (containerHeight / state.canvas.scale) * scaleY;
    const viewportX = (-state.canvas.x / state.canvas.scale) * scaleX;
    const viewportY = (-state.canvas.y / state.canvas.scale) * scaleY;

    viewport.style.width = viewportWidth + 'px';
    viewport.style.height = viewportHeight + 'px';
    viewport.style.left = viewportX + 'px';
    viewport.style.top = viewportY + 'px';
}

// ============================================================================
// FILTERS & SEARCH
// ============================================================================

function toggleFilters() {
    const panel = document.getElementById('filtersPanel');
    panel.classList.toggle('open');
}

function applyFilters() {
    // Update filter state
    state.filters.status = [];
    if (document.getElementById('filter-active').checked) state.filters.status.push('active');
    if (document.getElementById('filter-paused').checked) state.filters.status.push('paused');
    if (document.getElementById('filter-completed').checked) state.filters.status.push('completed');
    if (document.getElementById('filter-archived').checked) state.filters.status.push('archived');

    state.filters.copywriters = [];
    if (document.getElementById('filter-maria').checked) state.filters.copywriters.push('Maria Silva');
    if (document.getElementById('filter-joao').checked) state.filters.copywriters.push('João Santos');
    if (document.getElementById('filter-ana').checked) state.filters.copywriters.push('Ana Costa');

    state.filters.tags = [];
    if (document.getElementById('filter-tag-video').checked) state.filters.tags.push('Vídeo');
    if (document.getElementById('filter-tag-carousel').checked) state.filters.tags.push('Carrossel');
    if (document.getElementById('filter-tag-static').checked) state.filters.tags.push('Imagem Estática');

    state.filters.highCTR = document.getElementById('filter-high-ctr').checked;
    state.filters.lowCPC = document.getElementById('filter-low-cpc').checked;

    renderCards();
    updateMinimap();
}

function searchCards() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    state.filters.search = searchTerm;
    renderCards();
    updateMinimap();
}

function getFilteredCards() {
    return state.cards.filter(card => {
        // Status filter
        if (!state.filters.status.includes(card.status)) return false;

        // Copywriter filter
        if (!state.filters.copywriters.includes(card.copywriter)) return false;

        // Tags filter (at least one tag must match)
        const hasMatchingTag = card.tags.some(tag => state.filters.tags.includes(tag));
        if (!hasMatchingTag) return false;

        // Performance filters
        if (state.filters.highCTR && card.ctr <= 3) return false;
        if (state.filters.lowCPC && card.cpc >= 2) return false;

        // Search filter
        if (state.filters.search) {
            const searchLower = state.filters.search.toLowerCase();
            const matchesId = card.id.toLowerCase().includes(searchLower);
            const matchesTitle = card.title.toLowerCase().includes(searchLower);
            const matchesCopywriter = card.copywriter.toLowerCase().includes(searchLower);
            const matchesTags = card.tags.some(tag => tag.toLowerCase().includes(searchLower));

            if (!matchesId && !matchesTitle && !matchesCopywriter && !matchesTags) {
                return false;
            }
        }

        return true;
    });
}

// ============================================================================
// DETAILS PANEL
// ============================================================================

function viewDetails(cardId) {
    const card = state.cards.find(c => c.id === cardId);
    if (!card) return;

    const panel = document.getElementById('detailsPanel');
    const content = document.getElementById('detailsContent');

    // Get related cards
    const relatedCards = card.connections
        .map(id => state.cards.find(c => c.id === id))
        .filter(c => c);

    content.innerHTML = `
        <div class="detail-section">
            <h3>Preview</h3>
            <div class="detail-large-preview">📸 Preview em Alta Resolução</div>
        </div>

        <div class="detail-section">
            <h3>Informações</h3>
            <p><strong>ID:</strong> ${card.id}</p>
            <p><strong>Título:</strong> ${card.title}</p>
            <p><strong>Copywriter:</strong> ${card.copywriter}</p>
            <p><strong>Status:</strong> ${getStatusLabel(card.status)}</p>
        </div>

        <div class="detail-section">
            <h3>Performance</h3>
            <p><strong>CTR:</strong> ${card.ctr}%</p>
            <p><strong>CPC:</strong> R$${card.cpc.toFixed(2)}</p>
        </div>

        <div class="detail-section">
            <h3>Tags</h3>
            <div class="card-tags">
                ${card.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        </div>

        ${relatedCards.length > 0 ? `
            <div class="detail-section">
                <h3>Criativos Relacionados</h3>
                <div class="related-cards">
                    ${relatedCards.map(rc => `
                        <div class="related-card" onclick="viewDetails('${rc.id}')">
                            <div class="related-card-header">
                                <span class="related-card-id">${rc.id}</span>
                                <span class="card-status ${rc.status}">${getStatusLabel(rc.status)}</span>
                            </div>
                            <div class="related-card-title">${rc.title}</div>
                            <div class="connection-type">Variação / Teste A/B</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : ''}
    `;

    panel.classList.add('open');
}

function closeDetails() {
    document.getElementById('detailsPanel').classList.remove('open');
}

// ============================================================================
// CONTEXT MENU
// ============================================================================

function handleContextMenu(e) {
    const cardNode = e.target.closest('.card-node');

    if (cardNode) {
        e.preventDefault();
        const cardId = cardNode.dataset.cardId;
        state.contextMenuCardId = cardId;
        state.selectedCardId = cardId;

        // Update visual selection
        document.querySelectorAll('.card-node').forEach(card => {
            card.classList.remove('selected');
        });
        cardNode.classList.add('selected');

        const menu = document.getElementById('contextMenu');
        menu.style.left = e.pageX + 'px';
        menu.style.top = e.pageY + 'px';
        menu.classList.add('show');
    }
}

function hideContextMenu() {
    document.getElementById('contextMenu').classList.remove('show');
}

function editCard() {
    const cardId = state.contextMenuCardId;
    alert(`Editar card ${cardId} - Funcionalidade em desenvolvimento`);
    hideContextMenu();
}

function duplicateCard() {
    const cardId = state.contextMenuCardId;
    const card = state.cards.find(c => c.id === cardId);

    if (card) {
        const newCard = {
            ...card,
            id: `CRT-${String(state.cards.length + 1).padStart(3, '0')}`,
            title: card.title + ' (Cópia)',
            x: card.x + 50,
            y: card.y + 50,
            connections: []
        };

        state.cards.push(newCard);
        saveData();
        renderCards();
        updateMinimap();
    }

    hideContextMenu();
}

function connectCards() {
    alert('Selecione o card de destino - Funcionalidade em desenvolvimento');
    hideContextMenu();
}

function changeStatus(newStatus) {
    const cardId = state.contextMenuCardId;
    const card = state.cards.find(c => c.id === cardId);

    if (card) {
        card.status = newStatus;
        saveData();
        renderCards();
        updateMinimap();
    }

    hideContextMenu();
}

function deleteCard() {
    const cardId = state.contextMenuCardId;

    if (confirm(`Tem certeza que deseja deletar o card ${cardId}?`)) {
        state.cards = state.cards.filter(c => c.id !== cardId);

        // Remove connections to this card
        state.cards.forEach(card => {
            if (card.connections) {
                card.connections = card.connections.filter(id => id !== cardId);
            }
        });

        saveData();
        renderCards();
        updateMinimap();
    }

    hideContextMenu();
}

// ============================================================================
// TOOLBAR ACTIONS
// ============================================================================

function addNewCard() {
    const newId = `CRT-${String(state.cards.length + 1).padStart(3, '0')}`;

    const newCard = {
        id: newId,
        title: 'Novo Criativo',
        copywriter: 'Maria Silva',
        status: 'active',
        x: (-state.canvas.x / state.canvas.scale) + 100,
        y: (-state.canvas.y / state.canvas.scale) + 100,
        ctr: 0,
        cpc: 0,
        tags: ['Imagem Estática'],
        connections: []
    };

    state.cards.push(newCard);
    saveData();
    renderCards();
    updateMinimap();

    // Select and view details of new card
    viewDetails(newId);
}

function exportData() {
    const data = {
        cards: state.cards,
        connections: state.connections,
        exportDate: new Date().toISOString()
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `creative-canvas-${Date.now()}.json`;
    a.click();

    URL.revokeObjectURL(url);
}

function resetView() {
    state.canvas.x = -4500;
    state.canvas.y = -4500;
    state.canvas.scale = 1;
    updateCanvasTransform();
    updateZoomLevel();
    updateMinimap();
}

// ============================================================================
// KEYBOARD SHORTCUTS
// ============================================================================

function handleKeyboard(e) {
    // Delete selected card
    if (e.key === 'Delete' && state.selectedCardId) {
        state.contextMenuCardId = state.selectedCardId;
        deleteCard();
    }

    // Duplicate with Ctrl+D
    if (e.key === 'd' && (e.ctrlKey || e.metaKey) && state.selectedCardId) {
        e.preventDefault();
        state.contextMenuCardId = state.selectedCardId;
        duplicateCard();
    }

    // Close panels with Escape
    if (e.key === 'Escape') {
        closeDetails();
        hideContextMenu();
        document.getElementById('filtersPanel').classList.remove('open');
    }

    // Zoom with +/-
    if (e.key === '+' || e.key === '=') {
        zoomIn();
    }
    if (e.key === '-') {
        zoomOut();
    }

    // Reset view with 0
    if (e.key === '0') {
        resetView();
    }
}

// ============================================================================
// DATA PERSISTENCE
// ============================================================================

function saveData() {
    localStorage.setItem('creative-canvas-cards', JSON.stringify(state.cards));
    localStorage.setItem('creative-canvas-connections', JSON.stringify(state.connections));
}

// ============================================================================
// START APPLICATION
// ============================================================================

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Update minimap on window resize
window.addEventListener('resize', updateMinimap);
