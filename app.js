const { useState, useEffect } = React;

// CONFIGURAÇÃO - URL DO BACKEND
const BACKEND_URL = 'https://creative-forge-backend-tedxgroup.replit.app';

// ============================================================================
// COMPONENTE: My Scripts View
// ============================================================================
const MyScriptsView = ({ setCurrentView }) => {
  const [scripts, setScripts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedScript, setSelectedScript] = useState(null);
  const [filters, setFilters] = useState({
    subfatia: '',
    avatar: '',
    format: '',
    is_winner: false
  });
  
  // Carregar scripts
  const loadScripts = async () => {
    setIsLoading(true);
    try {
      let url = `${BACKEND_URL}/api/scripts?limit=100`;
      
      if (filters.subfatia) url += `&subfatia_id=${filters.subfatia}`;
      if (filters.avatar) url += `&avatar=${filters.avatar}`;
      if (filters.format) url += `&format=${filters.format}`;
      if (filters.is_winner) url += `&is_winner=true`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setScripts(data.scripts);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar scripts:', error);
      alert('Erro ao carregar histórico');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Carregar ao montar
  useEffect(() => {
    loadScripts();
  }, [filters]);
  
  // Marcar como winner
  const toggleWinner = async (scriptId, currentStatus) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/scripts/${scriptId}/performance`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_winner: !currentStatus })
      });
      
      if (response.ok) {
        loadScripts(); // Recarrega lista
      }
    } catch (error) {
      console.error('❌ Erro ao atualizar:', error);
    }
  };
  
  // Deletar script
  const deleteScript = async (scriptId) => {
    if (!confirm('Tem certeza que quer arquivar este script?')) return;
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/scripts/${scriptId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        loadScripts();
        setSelectedScript(null);
      }
    } catch (error) {
      console.error('❌ Erro ao deletar:', error);
    }
  };
  
  return (
    <div style={{minHeight: '100vh', backgroundColor: '#F9FAFB'}}>
      {/* Header já existe no componente pai */}
      
      <div style={{maxWidth: '1400px', margin: '0 auto', padding: '32px 16px'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px'}}>
          <h2 style={{fontSize: '28px', fontWeight: 'bold'}}>📚 My Scripts</h2>
          <div style={{fontSize: '14px', color: '#6B7280'}}>
            {scripts.length} scripts saved
          </div>
        </div>
        
        {/* Filtros */}
        <div style={{
          backgroundColor: 'white',
          padding: '16px',
          borderRadius: '12px',
          marginBottom: '24px',
          display: 'flex',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <label style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
            <input
              type="checkbox"
              checked={filters.is_winner}
              onChange={(e) => setFilters({...filters, is_winner: e.target.checked})}
            />
            <span style={{fontSize: '14px'}}>⭐ Winners only</span>
          </label>
        </div>
        
        {/* Loading */}
        {isLoading && (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px'}}>⏳</div>
            <div style={{fontSize: '18px', color: '#6B7280'}}>Loading scripts...</div>
          </div>
        )}
        
        {/* Lista de Scripts */}
        {!isLoading && scripts.length === 0 && (
          <div style={{
            backgroundColor: 'white',
            padding: '48px',
            borderRadius: '12px',
            textAlign: 'center'
          }}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>📝</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', marginBottom: '8px'}}>
              No scripts yet
            </div>
            <div style={{fontSize: '14px', color: '#6B7280', marginBottom: '24px'}}>
              Generate your first script to see it here!
            </div>
            <button
              onClick={() => setCurrentView('wizard')}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: '8px',
                border: 'none',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              Create Script
            </button>
          </div>
        )}
        
        {/* Grid de Scripts */}
        {!isLoading && scripts.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '16px'
          }}>
            {scripts.map(script => (
              <div
                key={script.id}
                style={{
                  backgroundColor: 'white',
                  padding: '20px',
                  borderRadius: '12px',
                  border: script.is_winner ? '2px solid #FCD34D' : '2px solid #E5E7EB',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  position: 'relative'
                }}
                onClick={() => setSelectedScript(script)}
              >
                {/* Winner badge */}
                {script.is_winner && (
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backgroundColor: '#FCD34D',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    ⭐ WINNER
                  </div>
                )}
                
                {/* Título */}
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: 'bold',
                  marginBottom: '12px',
                  paddingRight: script.is_winner ? '80px' : '0'
                }}>
                  {script.script_title || 'Untitled Script'}
                </h3>
                
                {/* Preview */}
                <div style={{
                  fontSize: '13px',
                  color: '#6B7280',
                  marginBottom: '12px',
                  height: '60px',
                  overflow: 'hidden',
                  lineHeight: '1.5'
                }}>
                  {script.preview}...
                </div>
                
                {/* Metadata */}
                <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px'}}>
                  <span style={{
                    fontSize: '11px',
                    backgroundColor: '#EFF6FF',
                    color: '#2563EB',
                    padding: '4px 8px',
                    borderRadius: '12px'
                  }}>
                    {script.avatar_used}
                  </span>
                  <span style={{
                    fontSize: '11px',
                    backgroundColor: '#F3F4F6',
                    padding: '4px 8px',
                    borderRadius: '12px'
                  }}>
                    {script.format_used}
                  </span>
                  <span style={{
                    fontSize: '11px',
                    backgroundColor: '#FEF3C7',
                    padding: '4px 8px',
                    borderRadius: '12px'
                  }}>
                    {script.word_count} words
                  </span>
                </div>
                
                {/* Data */}
                <div style={{fontSize: '12px', color: '#9CA3AF', marginBottom: '12px'}}>
                  {new Date(script.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
                
                {/* Actions */}
                <div style={{display: 'flex', gap: '8px'}}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWinner(script.id, script.is_winner);
                    }}
                    style={{
                      flex: 1,
                      padding: '8px',
                      backgroundColor: script.is_winner ? '#FCD34D' : '#F3F4F6',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    {script.is_winner ? '⭐ Winner' : '☆ Mark Winner'}
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteScript(script.id);
                    }}
                    style={{
                      padding: '8px 12px',
                      backgroundColor: '#FEE2E2',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Modal de Script Completo */}
      {selectedScript && (
        <ScriptDetailModal
          script={selectedScript}
          onClose={() => setSelectedScript(null)}
        />
      )}
    </div>
  );
};

// ============================================================================
// COMPONENTE: Modal de Detalhes do Script
// ============================================================================
const ScriptDetailModal = ({ script, onClose }) => {
  const [fullScript, setFullScript] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const loadFullScript = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/scripts/${script.id}`);
        const data = await response.json();
        if (data.success) {
          setFullScript(data.script);
        }
      } catch (error) {
        console.error('❌ Erro:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadFullScript();
  }, [script.id]);
  
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '16px',
          maxWidth: '800px',
          width: '100%',
          maxHeight: '90vh',
          overflow: 'auto',
          padding: '32px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {isLoading ? (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px'}}>⏳</div>
            <div>Loading...</div>
          </div>
        ) : (
          <>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '24px'}}>
              <h2 style={{fontSize: '24px', fontWeight: 'bold'}}>
                {fullScript.script_title}
              </h2>
              <button
                onClick={onClose}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#F3F4F6',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                ✕ Close
              </button>
            </div>
            
            {/* Metadata */}
            <div style={{backgroundColor: '#F9FAFB', padding: '16px', borderRadius: '8px', marginBottom: '24px'}}>
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '14px'}}>
                <div><strong>Audience:</strong> {fullScript.subfatia_name}</div>
                <div><strong>Avatar:</strong> {fullScript.avatar_used}</div>
                <div><strong>Format:</strong> {fullScript.format_used}</div>
                <div><strong>Words:</strong> {fullScript.word_count}</div>
              </div>
            </div>
            
            {/* Script Content */}
            <div style={{
              backgroundColor: '#FAFAFA',
              padding: '20px',
              borderRadius: '8px',
              fontSize: '14px',
              lineHeight: '1.8',
              fontFamily: 'Georgia, serif',
              whiteSpace: 'pre-wrap',
              marginBottom: '24px'
            }}>
              {fullScript.script_content}
            </div>
            
            {/* Copy Button */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(fullScript.script_content);
                alert('Copied to clipboard!');
              }}
              style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 'bold',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              📋 Copy to Clipboard
            </button>
          </>
        )}
      </div>
    </div>
  );
};
const CreativeForgeAI = () => {
  // ========== NOVO: Sistema de navegação ==========
  const [currentView, setCurrentView] = useState('wizard'); // 'wizard' ou 'my-scripts'
  // ================================================
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [generatedScript, setGeneratedScript] = useState(null);
  
  const totalSteps = 9; // 9 steps totais
  
  // Estados principais
  const [subfatias, setSubfatias] = useState([]);
  const [selectedSubfatia, setSelectedSubfatia] = useState(null);
  
  // Estados de elementos criativos (vêm do banco)
  const [avatars, setAvatars] = useState([]);
  const [angles, setAngles] = useState([]);
  const [formats, setFormats] = useState([]);
  const [pains, setPains] = useState([]);
  const [benefits, setBenefits] = useState([]);
  
  const [formData, setFormData] = useState({
    selectedAvatar: null,
    selectedAngles: [],
    selectedFormat: null,
    selectedPains: [],
    selectedBenefits: [],
    frameworkChoice: '',
    selectedFramework: '',
    referenceCopy: '',
    maxWords: 350,
    teasingSolution: '',
    customInstructions: '',
  });

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // ====================================================================
  // Buscar sub-fatias do banco
  // ====================================================================
  const loadSubfatias = async () => {
    setIsLoading(true);
    setLoadingMessage('📊 Carregando públicos do banco de dados...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/subfatias`);
      const data = await response.json();
      
      if (data.success) {
        setSubfatias(data.subfatias);
        console.log('✅ Sub-fatias carregadas:', data.count);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar sub-fatias:', error);
      alert('Erro ao carregar públicos');
    } finally {
      setIsLoading(false);
    }
  };

  // Carregar detalhes completos de uma sub-fatia
  const loadSubfatiaDetails = async (subfatiaId) => {
    setIsLoading(true);
    setLoadingMessage('🎯 Carregando avatares, ângulos e formatos...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/subfatia/${subfatiaId}`);
      const data = await response.json();
      
      if (data.success) {
        const subfatia = data.subfatia;
        
        setAvatars(subfatia.avatares || []);
        setAngles(subfatia.angulos || []);
        setFormats(subfatia.formatos || []);
        setPains(subfatia.main_frustrations || []);
        setBenefits(subfatia.main_desires || []);
        
        console.log('✅ Detalhes carregados:');
        console.log('   - Avatares:', subfatia.avatares?.length);
        console.log('   - Ângulos:', subfatia.angulos?.length);
        console.log('   - Formatos:', subfatia.formatos?.length);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar detalhes:', error);
      alert('Erro ao carregar detalhes da sub-fatia');
    } finally {
      setIsLoading(false);
    }
  };

const generateScript = async () => {
  setIsLoading(true);
  setLoadingMessage('📝 Claude está escrevendo seu script...\nIsto pode levar 15-30 segundos...');
  
  const avatar = avatars.find(a => a.id === formData.selectedAvatar);
  const angulo = angles.find(a => a.id === formData.selectedAngles[0]);
  const formato = formats.find(f => f.id === formData.selectedFormat);
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/generate-script-with-flow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subfatia_id: selectedSubfatia.id,
        avatar_escolhido: avatar?.name,
        angulo_escolhido: angulo?.type,
        formato_escolhido: formato?.name,
        framework_choice: formData.frameworkChoice,
        selected_framework: formData.selectedFramework,
        reference_copy: formData.referenceCopy,
        teasing_solution: formData.teasingSolution || '',
        custom_instructions: formData.customInstructions || '',
        max_words: formData.maxWords
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      setGeneratedScript(data.script);
      console.log('✅ Script gerado!');
      
      // ========== NOVO: AUTO-SALVAR NO HISTÓRICO ==========
      try {
        const saveResponse = await fetch(`${BACKEND_URL}/api/scripts/save`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            script_title: `${selectedSubfatia.name} - ${avatar?.name}`,
            script_content: data.script,
            subfatia_id: selectedSubfatia.id,
            subfatia_name: selectedSubfatia.name,
            avatar_used: avatar?.name,
            avatar_type: avatar?.type,
            angles_used: formData.selectedAngles.map(id => 
              angles.find(a => a.id === id)?.type
            ).filter(Boolean),
            format_used: formato?.name,
            framework_choice: formData.frameworkChoice,
            framework_used: formData.selectedFramework || null,
            max_words: formData.maxWords,
            teasing_solution: formData.teasingSolution,
            custom_instructions: formData.customInstructions,
            word_count: data.metadata?.word_count,
            principles_applied: data.metadata?.principles_applied,
            estimated_cost: data.metadata?.estimated_cost
          })
        });
        
        const saveData = await saveResponse.json();
        if (saveData.success) {
          console.log('💾 Script salvo no histórico! ID:', saveData.script_id);
        }
      } catch (saveError) {
        console.error('⚠️ Erro ao salvar no histórico:', saveError);
        // Não bloqueia - script foi gerado com sucesso
      }
      // ====================================================
      
    } else {
      throw new Error(data.error || 'Erro ao gerar script');
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
    alert('Erro ao gerar script: ' + error.message);
  } finally {
    setIsLoading(false);
  }
};

  // Auto-carregar sub-fatias ao entrar no Step 2
  useEffect(() => {
    if (currentStep === 2 && subfatias.length === 0) {
      loadSubfatias();
    }
  }, [currentStep]);

  // Carregar detalhes quando seleciona sub-fatia
  useEffect(() => {
    if (selectedSubfatia) {
      loadSubfatiaDetails(selectedSubfatia.id);
    }
  }, [selectedSubfatia]);

  const renderStep = () => {
    // ETAPA 1: Nicho (hardcoded - Diabetes)
    if (currentStep === 1) {
      return (
        <div className="space-y-6">
          <div style={{backgroundColor: '#EFF6FF', padding: '24px', borderRadius: '12px', border: '2px solid #BFDBFE'}}>
            <h3 style={{fontWeight: 'bold', fontSize: '18px', marginBottom: '8px'}}>Selected Niche</h3>
            <div style={{fontSize: '32px', fontWeight: 'bold', color: '#2563EB'}}>💉 Diabetes</div>
            <p style={{fontSize: '14px', color: '#6B7280', marginTop: '8px'}}>Specialized for the US market</p>
          </div>
        </div>
      );
    }
    
    // ETAPA 2: Escolher Sub-fatia
    if (currentStep === 2) {
      if (!Array.isArray(subfatias) || subfatias.length === 0) {
        return (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>📊</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', color: '#6B7280'}}>Loading audiences...</div>
          </div>
        );
      }
      
      return (
        <div style={{display: 'grid', gap: '12px', maxHeight: '500px', overflowY: 'auto', paddingRight: '8px'}}>
          <div style={{backgroundColor: '#DBEAFE', padding: '12px', borderRadius: '8px', marginBottom: '8px'}}>
            <p style={{fontSize: '14px', color: '#1E40AF'}}>
              🎯 Selecione o público-alvo mais específico para seu produto
            </p>
          </div>
          
          {subfatias.map(subfatia => (
            <div
              key={subfatia.id}
              onClick={() => {
                setSelectedSubfatia(subfatia);
                updateFormData('selectedSubfatia', subfatia.id);
              }}
              style={{
                padding: '16px',
                border: selectedSubfatia?.id === subfatia.id ? '2px solid #3B82F6' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: selectedSubfatia?.id === subfatia.id ? '#EFF6FF' : 'white',
                transition: 'all 0.2s'
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px'}}>
                <div style={{fontWeight: 'bold', fontSize: '16px'}}>{subfatia.name}</div>
                <div style={{fontSize: '12px', backgroundColor: '#F3F4F6', padding: '4px 8px', borderRadius: '4px'}}>
                  Size: {subfatia.audience_size}/10
                </div>
              </div>
              
              <div style={{fontSize: '14px', color: '#DC2626', marginBottom: '4px'}}>
                <strong>Pain:</strong> {subfatia.core_pain}
              </div>
              
              <div style={{fontSize: '13px', color: '#059669', marginBottom: '8px'}}>
                <strong>Seeking:</strong> {subfatia.core_benefit_sought}
              </div>
              
              <div style={{display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap'}}>
                <span style={{fontSize: '11px', backgroundColor: '#DDD6FE', color: '#5B21B6', padding: '2px 8px', borderRadius: '12px'}}>
                  Awareness {subfatia.awareness_level}/5
                </span>
                <span style={{fontSize: '11px', backgroundColor: '#FEE2E2', color: '#991B1B', padding: '2px 8px', borderRadius: '12px'}}>
                  {subfatia.dominant_emotion}
                </span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    // ETAPA 3: Escolher Avatar
    if (currentStep === 3) {
      if (!Array.isArray(avatars) || avatars.length === 0) {
        return (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🎭</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', color: '#6B7280'}}>Loading avatars...</div>
          </div>
        );
      }
      
      return (
        <div style={{display: 'grid', gap: '16px', maxHeight: '500px', overflowY: 'auto'}}>
          <div style={{backgroundColor: '#FEF3C7', padding: '12px', borderRadius: '8px', border: '2px solid #FCD34D'}}>
            <p style={{fontSize: '14px', color: '#92400E'}}>
              🎭 Escolha o avatar/narrador que melhor comunica com este público
            </p>
          </div>
          
          {avatars.map((avatar) => (
            <div
              key={avatar.id}
              onClick={() => updateFormData('selectedAvatar', avatar.id)}
              style={{
                padding: '16px',
                border: formData.selectedAvatar === avatar.id ? '2px solid #10B981' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedAvatar === avatar.id ? '#ECFDF5' : 'white'
              }}
            >
              <div style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '4px'}}>
                {avatar.name} ({avatar.type})
              </div>
              <div style={{fontSize: '13px', color: '#6B7280', marginBottom: '8px'}}>
                {avatar.specific_example || avatar.why_works}
              </div>
              <div style={{fontSize: '12px', color: '#10B981', fontStyle: 'italic'}}>
                💡 {avatar.why_works}
              </div>
              <div style={{marginTop: '8px', fontSize: '12px', fontWeight: 'bold', color: '#059669'}}>
                Match Score: {avatar.match_score}/10
              </div>
            </div>
          ))}
        </div>
      );
    }

    // ETAPA 4: Escolher Ângulos
    if (currentStep === 4) {
      if (!Array.isArray(angles) || angles.length === 0) {
        return (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🎯</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', color: '#6B7280'}}>Loading angles...</div>
          </div>
        );
      }
      
      return (
        <div style={{display: 'grid', gap: '12px', maxHeight: '500px', overflowY: 'auto'}}>
          <div style={{backgroundColor: '#FEF2F2', padding: '12px', borderRadius: '8px', border: '1px solid #FECACA'}}>
            <p style={{fontSize: '14px', color: '#991B1B'}}>
              🎯 Selecione 1-2 ângulos mais efetivos para este público
            </p>
          </div>
          
          {angles.map(angle => (
            <label
              key={angle.id}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '16px',
                border: (formData.selectedAngles || []).includes(angle.id) ? '2px solid #F59E0B' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: (formData.selectedAngles || []).includes(angle.id) ? '#FEF3C7' : 'white'
              }}
            >
              <input
                type="checkbox"
                checked={(formData.selectedAngles || []).includes(angle.id)}
                onChange={(e) => {
                  const current = formData.selectedAngles || [];
                  const updated = e.target.checked
                    ? [...current, angle.id]
                    : current.filter(a => a !== angle.id);
                  updateFormData('selectedAngles', updated);
                }}
                style={{marginTop: '4px'}}
              />
              <div style={{flex: 1}}>
                <div style={{fontWeight: 'bold', fontSize: '14px', marginBottom: '4px'}}>
                  {angle.type} - Score: {angle.effectiveness_score}/10
                </div>
                <div style={{fontSize: '13px', color: '#4B5563', fontStyle: 'italic', marginBottom: '8px'}}>
                  "{angle.hook_example}"
                </div>
              </div>
            </label>
          ))}
        </div>
      );
    }

    // ETAPA 5: Selecionar Dores e Benefícios
    if (currentStep === 5) {
      return (
        <div style={{display: 'grid', gap: '24px'}}>
          <div style={{backgroundColor: '#FEF2F2', padding: '16px', borderRadius: '8px'}}>
            <h3 style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '12px', color: '#DC2626'}}>
              💔 Principais Frustrações
            </h3>
            <div style={{display: 'grid', gap: '8px'}}>
              {pains.map((pain, idx) => (
                <label key={idx} style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer'}}>
                  <input
                    type="checkbox"
                    checked={(formData.selectedPains || []).includes(pain)}
                    onChange={(e) => {
                      const current = formData.selectedPains || [];
                      const updated = e.target.checked ? [...current, pain] : current.filter(p => p !== pain);
                      updateFormData('selectedPains', updated);
                    }}
                  />
                  <span style={{fontSize: '14px'}}>{pain}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div style={{backgroundColor: '#F0FDF4', padding: '16px', borderRadius: '8px'}}>
            <h3 style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '12px', color: '#16A34A'}}>
              ✨ Principais Desejos
            </h3>
            <div style={{display: 'grid', gap: '8px'}}>
              {benefits.map((benefit, idx) => (
                <label key={idx} style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer'}}>
                  <input
                    type="checkbox"
                    checked={(formData.selectedBenefits || []).includes(benefit)}
                    onChange={(e) => {
                      const current = formData.selectedBenefits || [];
                      const updated = e.target.checked ? [...current, benefit] : current.filter(b => b !== benefit);
                      updateFormData('selectedBenefits', updated);
                    }}
                  />
                  <span style={{fontSize: '14px'}}>{benefit}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // ETAPA 6: Escolher Formato Visual
    if (currentStep === 6) {
      if (!Array.isArray(formats) || formats.length === 0) {
        return (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🎬</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', color: '#6B7280'}}>Loading formats...</div>
          </div>
        );
      }
      
      return (
        <div style={{display: 'grid', gap: '12px', maxHeight: '500px', overflowY: 'auto'}}>
          <div style={{backgroundColor: '#DBEAFE', padding: '12px', borderRadius: '8px'}}>
            <p style={{fontSize: '14px', color: '#1E40AF'}}>
              🎬 Formatos específicos recomendados para este público
            </p>
          </div>
          
          {formats.map(format => (
            <div
              key={format.id}
              onClick={() => updateFormData('selectedFormat', format.id)}
              style={{
                padding: '16px',
                border: formData.selectedFormat === format.id ? '2px solid #3B82F6' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedFormat === format.id ? '#EFF6FF' : 'white'
              }}
            >
              <div style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '4px'}}>
                {format.name}
              </div>
              <div style={{fontSize: '13px', color: '#4B5563', marginBottom: '8px'}}>
                {format.description}
              </div>
              <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px'}}>
                <span style={{fontSize: '11px', backgroundColor: '#DBEAFE', padding: '4px 8px', borderRadius: '12px'}}>
                  {format.ideal_platform}
                </span>
                <span style={{fontSize: '11px', backgroundColor: '#D1FAE5', fontWeight: 'bold', padding: '4px 8px', borderRadius: '12px'}}>
                  Score: {format.conversion_score}/10
                </span>
              </div>
            </div>
          ))}
        </div>
      );
    }

    // ETAPA 7: Framework (CORRIGIDO)
    if (currentStep === 7) {
      return (
        <div style={{display: 'grid', gap: '16px'}}>
          <div style={{backgroundColor: '#F3F4F6', padding: '12px', borderRadius: '8px', marginBottom: '8px'}}>
            <p style={{fontSize: '14px', color: '#374151'}}>
              📐 Escolha como estruturar o script (opcional)
            </p>
          </div>
          
          <label style={{
            display: 'flex',
            gap: '12px',
            padding: '16px',
            border: formData.frameworkChoice === 'framework' ? '2px solid #8B5CF6' : '2px solid #E5E7EB',
            borderRadius: '8px',
            cursor: 'pointer',
            backgroundColor: formData.frameworkChoice === 'framework' ? '#F5F3FF' : 'white'
          }}>
            <input
              type="radio"
              name="frameworkChoice"
              value="framework"
              checked={formData.frameworkChoice === 'framework'}
              onChange={(e) => updateFormData('frameworkChoice', e.target.value)}
            />
            <div style={{flex: 1}}>
              <div style={{fontWeight: 'bold', marginBottom: '8px'}}>Use Validated Framework</div>
              {formData.frameworkChoice === 'framework' && (
                <select
                  value={formData.selectedFramework}
                  onChange={(e) => updateFormData('selectedFramework', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    marginTop: '8px'
                  }}
                >
                  <option value="">Select framework...</option>
                  <option value="PAS">PAS (Problem-Agitate-Solution)</option>
                  <option value="AIDA">AIDA (Attention-Interest-Desire-Action)</option>
                  <option value="BAB">Before-After-Bridge</option>
                  <option value="PASTOR">PASTOR (Problem-Amplify-Story-Testimony-Offer-Response)</option>
                </select>
              )}
            </div>
          </label>

          <label style={{
            display: 'flex',
            gap: '12px',
            padding: '16px',
            border: formData.frameworkChoice === 'reference' ? '2px solid #8B5CF6' : '2px solid #E5E7EB',
            borderRadius: '8px',
            cursor: 'pointer',
            backgroundColor: formData.frameworkChoice === 'reference' ? '#F5F3FF' : 'white'
          }}>
            <input
              type="radio"
              name="frameworkChoice"
              value="reference"
              checked={formData.frameworkChoice === 'reference'}
              onChange={(e) => updateFormData('frameworkChoice', e.target.value)}
            />
            <div style={{flex: 1}}>
              <div style={{fontWeight: 'bold', marginBottom: '8px'}}>Provide Reference Copy</div>
              <div style={{fontSize: '13px', color: '#6B7280', marginBottom: '8px'}}>
                Claude will analyze and replicate the structure
              </div>
              {formData.frameworkChoice === 'reference' && (
                <textarea
                  value={formData.referenceCopy}
                  onChange={(e) => updateFormData('referenceCopy', e.target.value)}
                  placeholder="Paste your reference script here..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '6px',
                    minHeight: '120px',
                    marginTop: '8px',
                    fontSize: '14px',
                    fontFamily: 'monospace'
                  }}
                />
              )}
            </div>
          </label>

          <label style={{
            display: 'flex',
            gap: '12px',
            padding: '16px',
            border: formData.frameworkChoice === 'none' ? '2px solid #8B5CF6' : '2px solid #E5E7EB',
            borderRadius: '8px',
            cursor: 'pointer',
            backgroundColor: formData.frameworkChoice === 'none' ? '#F5F3FF' : 'white'
          }}>
            <input
              type="radio"
              name="frameworkChoice"
              value="none"
              checked={formData.frameworkChoice === 'none'}
              onChange={(e) => updateFormData('frameworkChoice', e.target.value)}
            />
            <div style={{flex: 1}}>
              <div style={{fontWeight: 'bold', marginBottom: '4px'}}>No Framework</div>
              <div style={{fontSize: '13px', color: '#6B7280'}}>
                Let Claude decide the best structure
              </div>
            </div>
          </label>
        </div>
      );
    }
    
// ETAPA 8: Configurações Finais (CORRIGIDO)
if (currentStep === 8) {
  return (
    <div style={{display: 'grid', gap: '24px'}}>
      {/* Max Words */}
      <div>
        <label style={{display: 'block', marginBottom: '8px', fontWeight: 'bold'}}>
          Max Words: {formData.maxWords}
        </label>
        <input
          type="range"
          min="100"
          max="500"
          step="50"
          value={formData.maxWords}
          onChange={(e) => updateFormData('maxWords', parseInt(e.target.value))}
          style={{width: '100%'}}
        />
        <div style={{marginTop: '8px', padding: '12px', backgroundColor: '#F3F4F6', borderRadius: '8px'}}>
          <p style={{fontSize: '14px', color: '#6B7280'}}>
            Scripts mais curtos (100-200 palavras) funcionam melhor para TikTok/Instagram Reels.
            Scripts mais longos (300-500 palavras) são ideais para YouTube/Facebook.
          </p>
        </div>
      </div>

      {/* Teasing Solution */}
      <div>
        <label style={{display: 'block', marginBottom: '8px', fontWeight: 'bold'}}>
          🎯 Teasing do Mecanismo (opcional)
        </label>
        <input
          type="text"
          placeholder='Ex: "molécula ausente no sangue" ou "células zumbis no pâncreas"'
          value={formData.teasingSolution || ''}
          onChange={(e) => updateFormData('teasingSolution', e.target.value)}
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '14px'
          }}
        />
        <p style={{fontSize: '12px', color: '#6B7280', marginTop: '4px'}}>
          Como você quer que a solução seja "teaseada" sem revelar tudo
        </p>
      </div>

      {/* Custom Instructions */}
      <div>
        <label style={{display: 'block', marginBottom: '8px', fontWeight: 'bold'}}>
          📝 Instruções Adicionais (opcional)
        </label>
        <textarea
          placeholder="Ex: Mencionar estudo de 2023, usar tom mais urgente, focar em medo de amputação, etc."
          value={formData.customInstructions || ''}
          onChange={(e) => updateFormData('customInstructions', e.target.value)}
          rows="4"
          style={{
            width: '100%',
            padding: '12px',
            border: '2px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '14px',
            fontFamily: 'inherit',
            resize: 'vertical'
          }}
        />
        <p style={{fontSize: '12px', color: '#6B7280', marginTop: '4px'}}>
          Qualquer informação extra ou elemento específico que quer no script
        </p>
      </div>
    </div>
  );
}

    return <div>Step {currentStep}</div>;
  };

  const stepTitles = [
    'Niche',
    'Choose Audience',
    'Select Avatar',
    'Select Angles',
    'Pains & Benefits',
    'Visual Format',
    'Framework',
    'Final Settings',
    'Generate'
  ];

  // Review & Generate Page
  if (currentStep === totalSteps) {
    const avatar = avatars.find(a => a.id === formData.selectedAvatar);
    const formato = formats.find(f => f.id === formData.selectedFormat);
    
    return (
      <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '32px'}}>
        <div style={{maxWidth: '1024px', margin: '0 auto'}}>
          <div style={{backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', padding: '32px'}}>
            <h2 style={{fontSize: '32px', fontWeight: 'bold', marginBottom: '24px', textAlign: 'center'}}>
              ✨ Review & Generate
            </h2>
            
            <div style={{backgroundColor: '#F9FAFB', padding: '16px', borderRadius: '12px', marginBottom: '24px'}}>
              <h3 style={{fontWeight: 'bold', marginBottom: '12px'}}>Selected:</h3>
              <div style={{fontSize: '14px', lineHeight: '1.8'}}>
                • Audience: {selectedSubfatia?.name}<br/>
                • Avatar: {avatar?.name}<br/>
                • Angles: {formData.selectedAngles?.length || 0}<br/>
                • Format: {formato?.name}<br/>
                • Framework: {formData.frameworkChoice === 'framework' ? formData.selectedFramework : formData.frameworkChoice === 'reference' ? 'Reference Copy' : 'Auto'}<br/>
                • Max Words: {formData.maxWords}
              </div>
            </div>
            
            <button
              onClick={generateScript}
              disabled={isLoading}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                padding: '20px',
                borderRadius: '12px',
                border: 'none',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.7 : 1
              }}
            >
              {isLoading ? '⏳ Generating...' : '🚀 GENERATE SCRIPT'}
            </button>
          </div>
          
          {generatedScript && (
            <div style={{backgroundColor: 'white', borderRadius: '16px', padding: '32px', marginTop: '24px'}}>
              <h3 style={{fontSize: '24px', fontWeight: 'bold', color: '#10B981', marginBottom: '16px'}}>
                ✅ Script Generated!
              </h3>
              <textarea
                value={generatedScript}
                onChange={(e) => setGeneratedScript(e.target.value)}
                style={{
                  width: '100%',
                  padding: '16px',
                  border: '2px solid #D1FAE5',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontFamily: 'Georgia, serif',
                  lineHeight: '1.6'
                }}
                rows="20"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedScript);
                  alert('Copied!');
                }}
                style={{
                  marginTop: '16px',
                  width: '100%',
                  backgroundColor: '#10B981',
                  color: 'white',
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: 'bold',
                  cursor: 'pointer'
                }}
              >
                📋 Copy to Clipboard
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }
// ========== RENDERIZAÇÃO CONDICIONAL ==========
if (currentView === 'my-scripts') {
  return <MyScriptsView setCurrentView={setCurrentView} />;
}
// =============================================

return (
  <div style={{minHeight: '100vh', backgroundColor: '#F9FAFB'}}>
    {isLoading && (
  return (
    <div style={{minHeight: '100vh', backgroundColor: '#F9FAFB'}}>
      {isLoading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '32px',
            borderRadius: '16px',
            textAlign: 'center',
            maxWidth: '400px'
          }}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🤖</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', marginBottom: '8px'}}>AI Working...</div>
            <div style={{fontSize: '14px', color: '#6B7280', whiteSpace: 'pre-line'}}>{loadingMessage}</div>
          </div>
        </div>
      )}
      
<header style={{
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  padding: '20px'
}}>
  <div style={{maxWidth: '1280px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
    <div>
      <h1 style={{fontSize: '28px', fontWeight: 'bold'}}>✨ Creative Forge AI</h1>
      <p style={{fontSize: '14px', opacity: 0.9}}>Database-Powered Script Generation v7.0</p>
    </div>
    
    {/* NOVO: Botões de navegação */}
    <div style={{display: 'flex', gap: '12px'}}>
      <button
        onClick={() => setCurrentView('wizard')}
        style={{
          padding: '10px 20px',
          backgroundColor: currentView === 'wizard' ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
          border: '2px solid rgba(255,255,255,0.3)',
          borderRadius: '8px',
          color: 'white',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
      >
        🎬 Create Script
      </button>
      
      <button
        onClick={() => setCurrentView('my-scripts')}
        style={{
          padding: '10px 20px',
          backgroundColor: currentView === 'my-scripts' ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.1)',
          border: '2px solid rgba(255,255,255,0.3)',
          borderRadius: '8px',
          color: 'white',
          fontWeight: 'bold',
          cursor: 'pointer',
          transition: 'all 0.2s'
        }}
      >
        📚 My Scripts
      </button>
    </div>
  </div>
</header>

      <div style={{backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'}}>
        <div style={{maxWidth: '1280px', margin: '0 auto', padding: '16px'}}>
          <div style={{marginBottom: '8px', display: 'flex', justifyContent: 'space-between'}}>
            <span style={{fontSize: '14px', fontWeight: '500'}}>Step {currentStep} of {totalSteps}</span>
            <span style={{fontSize: '14px', color: '#6B7280'}}>
              {Math.round((currentStep / totalSteps) * 100)}%
            </span>
          </div>
          <div style={{width: '100%', backgroundColor: '#E5E7EB', borderRadius: '9999px', height: '8px'}}>
            <div style={{
              background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
              height: '8px',
              borderRadius: '9999px',
              width: `${(currentStep / totalSteps) * 100}%`,
              transition: 'width 0.3s'
            }} />
          </div>
        </div>
      </div>

      <div style={{maxWidth: '1280px', margin: '0 auto', padding: '32px 16px'}}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          padding: '32px'
        }}>
          <h2 style={{fontSize: '24px', fontWeight: 'bold', marginBottom: '24px'}}>
            {stepTitles[currentStep - 1]}
          </h2>
          
          {renderStep()}

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: '1px solid #E5E7EB'
          }}>
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              style={{
                padding: '12px 24px',
                backgroundColor: '#E5E7EB',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '500',
                cursor: currentStep === 1 ? 'not-allowed' : 'pointer',
                opacity: currentStep === 1 ? 0.5 : 1
              }}
            >
              ← Back
            </button>
            
            <button
              onClick={() => setCurrentStep(Math.min(totalSteps, currentStep + 1))}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

ReactDOM.render(<CreativeForgeAI />, document.getElementById('root'));
