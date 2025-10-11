const { useState, useEffect } = React;

// CONFIGURAÇÃO - URL DO BACKEND
const BACKEND_URL = 'https://creative-forge-backend-tedxgroup.replit.app';

const CreativeForgeAI = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [generatedScript, setGeneratedScript] = useState(null);
  
  const totalSteps = 10;
  
  // Estados de dados gerados pela IA
  const [personas, setPersonas] = useState([]);
  const [avatars, setAvatars] = useState([]);
  const [angles, setAngles] = useState([]);
  const [tones, setTones] = useState([]);
  const [pains, setPains] = useState([]);
  const [benefits, setBenefits] = useState([]);
  const [formats, setFormats] = useState([]);
  
  const [formData, setFormData] = useState({
    niche: 'Diabetes',
    selectedPersona: null,
    selectedAvatar: null,
    selectedAngles: [],
    selectedTone: null,
    selectedPains: [],
    selectedBenefits: [],
    selectedFormat: null,
    frameworkChoice: '',
    selectedFramework: '',
    referenceCopy: '',
    maxWords: 300,
  });

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Gerar Personas ao entrar na Etapa 2
  const generatePersonas = async () => {
    if (personas.length > 0) return;
    
    setIsLoading(true);
    setLoadingMessage('🤖 IA analisando mercado de Diabetes...\nGerando 25 personas...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/generate-personas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ niche: formData.niche })
      });
      
      const data = await response.json();
      setPersonas(data.personas);
      console.log('✅ Personas geradas:', data.personas.length);
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('Erro ao gerar personas');
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar Avatares ao selecionar Persona
  const generateAvatars = async (persona) => {
    setIsLoading(true);
    setLoadingMessage('🎭 IA analisando persona...\nGerando avatares personalizados...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/generate-avatars`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona })
      });
      
      const data = await response.json();
      setAvatars(data.avatars);
      console.log('✅ Avatares gerados:', data.avatars.length);
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('Erro ao gerar avatares');
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar Ângulos
  const generateAngles = async (persona) => {
    setIsLoading(true);
    setLoadingMessage('🎯 IA identificando ângulos...\nAnalisando psicologia da persona...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/generate-angles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona })
      });
      
      const data = await response.json();
      setAngles(data.angles);
      console.log('✅ Ângulos gerados:', data.angles.length);
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('Erro ao gerar ângulos');
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar Tons
  const generateTones = async (persona, avatar) => {
    setIsLoading(true);
    setLoadingMessage('🎨 IA analisando combinação...\nSugerindo tons narrativos...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/generate-tones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona, avatar })
      });
      
      const data = await response.json();
      setTones(data.tones);
      console.log('✅ Tons gerados:', data.tones.length);
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('Erro ao gerar tons');
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar Dores e Benefícios
  const generatePainsBenefits = async (persona) => {
    setIsLoading(true);
    setLoadingMessage('💔 IA mapeando dores...\n✨ Identificando benefícios...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/generate-pains-benefits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona })
      });
      
      const data = await response.json();
      setPains(data.pains);
      setBenefits(data.benefits);
      console.log('✅ Dores/Benefícios gerados');
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('Erro ao gerar dores/benefícios');
    } finally {
      setIsLoading(false);
    }
  };

  // Sugerir Formatos
  const suggestFormats = async (persona, avatar) => {
    setIsLoading(true);
    setLoadingMessage('🎬 IA analisando preferências de mídia...\nSugerindo formatos específicos...');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/suggest-formats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona, avatar })
      });
      
      const data = await response.json();
      setFormats(data.formats);
      console.log('✅ Formatos sugeridos:', data.formats.length);
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('Erro ao sugerir formatos');
    } finally {
      setIsLoading(false);
    }
  };

  // Gerar Script Final
  const generateScript = async () => {
    setIsLoading(true);
    setLoadingMessage('📝 Claude está escrevendo seu script...\nIsto pode levar 15-30 segundos...');
    
    const persona = personas.find(p => p.id === formData.selectedPersona);
    const avatar = avatars.find(a => a.id === formData.selectedAvatar);
    const tone = tones.find(t => t.id === formData.selectedTone);
    
    const prompt = `You are an elite Direct Response copywriter specializing in diabetes supplements for the US market.

PERSONA PROFILE:
${JSON.stringify(persona, null, 2)}

CREATIVE ELEMENTS:
- Avatar: ${avatar.name} - ${avatar.description}
- Tone: ${tone.label}
- Format: ${formData.selectedFormat}
- Selected Angles: ${formData.selectedAngles.join(', ')}
- Selected Pains: ${formData.selectedPains.join(', ')}
- Selected Benefits: ${formData.selectedBenefits.join(', ')}

${formData.frameworkChoice === 'framework' ? `Framework: ${formData.selectedFramework}` : ''}
${formData.frameworkChoice === 'reference' ? `REFERENCE COPY:\n${formData.referenceCopy}` : ''}

REQUIREMENTS:
1. English only (US market)
2. Maximum ${formData.maxWords} words
3. TWO hooks (one open, one closed)
4. Pure text - NO formatting, NO brackets, NO stage directions

Generate the script now.`;

    try {
      const response = await fetch(`${BACKEND_URL}/api/generate-script`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      
      const data = await response.json();
      setGeneratedScript(data.content[0].text);
      console.log('✅ Script gerado!');
    } catch (error) {
      console.error('❌ Erro:', error);
      alert('Erro ao gerar script');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-gerar quando necessário
  useEffect(() => {
    if (currentStep === 2 && personas.length === 0) {
      generatePersonas();
    }
  }, [currentStep]);

  useEffect(() => {
    if (formData.selectedPersona && avatars.length === 0) {
      const persona = personas.find(p => p.id === formData.selectedPersona);
      if (persona) {
        generateAvatars(persona);
        generateAngles(persona);
        generatePainsBenefits(persona);
      }
    }
  }, [formData.selectedPersona]);

  useEffect(() => {
    if (formData.selectedAvatar && tones.length === 0) {
      const persona = personas.find(p => p.id === formData.selectedPersona);
      const avatar = avatars.find(a => a.id === formData.selectedAvatar);
      if (persona && avatar) {
        generateTones(persona, avatar);
        suggestFormats(persona, avatar);
      }
    }
  }, [formData.selectedAvatar]);

  const renderStep = () => {
    // ETAPA 1: Nicho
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
    
    // ETAPA 2: Escolher Persona
    if (currentStep === 2) {
      if (!Array.isArray(personas) || personas.length === 0) {
        return (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🤖</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', color: '#6B7280'}}>Loading personas...</div>
          </div>
        );
      }
      
      return (
        <div style={{display: 'grid', gap: '12px', maxHeight: '500px', overflowY: 'auto', paddingRight: '8px'}}>
          {personas.map(persona => (
            <div
              key={persona.id}
              onClick={() => updateFormData('selectedPersona', persona.id)}
              style={{
                padding: '16px',
                border: formData.selectedPersona === persona.id ? '2px solid #3B82F6' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedPersona === persona.id ? '#EFF6FF' : 'white',
                transition: 'all 0.2s'
              }}
            >
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px'}}>
                <div style={{fontWeight: 'bold', fontSize: '16px'}}>{persona.name}</div>
                <div style={{fontSize: '12px', backgroundColor: '#F3F4F6', padding: '4px 8px', borderRadius: '4px'}}>
                  {persona.age}yo {persona.gender === 'Male' ? '♂' : '♀'}
                </div>
              </div>
              <div style={{fontSize: '14px', color: '#4B5563', marginBottom: '8px'}}>{persona.situation}</div>
              <div style={{fontSize: '13px', color: '#6B7280'}}>
                <strong>Pain:</strong> {persona.pain}
              </div>
              <div style={{display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap'}}>
                <span style={{fontSize: '11px', backgroundColor: '#DDD6FE', color: '#5B21B6', padding: '2px 8px', borderRadius: '12px'}}>
                  Stage {persona.consciousness}/5
                </span>
                <span style={{fontSize: '11px', backgroundColor: '#D1FAE5', color: '#065F46', padding: '2px 8px', borderRadius: '12px'}}>
                  {persona.desire.split(' - ')[0]}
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
        <div style={{display: 'grid', gap: '16px'}}>
          <div style={{backgroundColor: '#FEF3C7', padding: '12px', borderRadius: '8px', border: '2px solid #FCD34D'}}>
            <p style={{fontSize: '14px', color: '#92400E'}}>
              ⭐ <strong>Primeiro avatar é CONTROLE (Celebridade)</strong> - IA escolheu baseado na persona
            </p>
          </div>
          
          {avatars.map((avatar, idx) => (
            <div
              key={avatar.id}
              onClick={() => updateFormData('selectedAvatar', avatar.id)}
              style={{
                padding: '16px',
                border: formData.selectedAvatar === avatar.id ? '2px solid #10B981' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedAvatar === avatar.id ? '#ECFDF5' : 'white',
                position: 'relative'
              }}
            >
              {avatar.isCelebrity && (
                <div style={{position: 'absolute', top: '8px', right: '8px', backgroundColor: '#FCD34D', color: '#92400E', fontSize: '11px', fontWeight: 'bold', padding: '4px 8px', borderRadius: '12px'}}>
                  CONTROLE ⭐
                </div>
              )}
              <div style={{display: 'flex', gap: '12px', alignItems: 'start'}}>
                <div style={{fontSize: '40px'}}>{avatar.emoji}</div>
                <div style={{flex: 1}}>
                  <div style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '4px'}}>{avatar.name}</div>
                  <div style={{fontSize: '13px', color: '#6B7280', marginBottom: '8px'}}>{avatar.description}</div>
                  <div style={{fontSize: '12px', color: '#10B981', fontStyle: 'italic'}}>
                    💡 {avatar.whyRecommended}
                  </div>
                  <div style={{marginTop: '8px', fontSize: '12px', fontWeight: 'bold', color: '#059669'}}>
                    Conversion Score: {avatar.conversionScore}/10
                  </div>
                </div>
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
              🎯 Selecione 1-3 ângulos que mais ressoam com a persona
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
                  {angle.type} - Score: {angle.effectivenessScore}/10
                </div>
                <div style={{fontSize: '13px', color: '#4B5563', fontStyle: 'italic', marginBottom: '8px'}}>
                  "{angle.hookExample}"
                </div>
                <div style={{fontSize: '12px', color: '#6B7280'}}>
                  💡 {angle.why}
                </div>
              </div>
            </label>
          ))}
        </div>
      );
    }

    // ETAPA 5: Escolher Tom
    if (currentStep === 5) {
      if (!Array.isArray(tones) || tones.length === 0) {
        return (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🎨</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', color: '#6B7280'}}>Loading tones...</div>
          </div>
        );
      }
      
      return (
        <div style={{display: 'grid', gap: '12px'}}>
          {tones.map(tone => (
            <label
              key={tone.id}
              onClick={() => updateFormData('selectedTone', tone.id)}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '16px',
                border: formData.selectedTone === tone.id ? '2px solid #8B5CF6' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedTone === tone.id ? '#F5F3FF' : 'white'
              }}
            >
              <input
                type="radio"
                name="tone"
                checked={formData.selectedTone === tone.id}
                onChange={() => {}}
                style={{marginTop: '4px'}}
              />
              <div style={{flex: 1}}>
                <div style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '4px'}}>
                  {tone.label} - {tone.effectivenessScore}/10
                </div>
                <div style={{fontSize: '13px', color: '#6B7280', fontStyle: 'italic', marginBottom: '8px'}}>
                  Example: "{tone.example}"
                </div>
                <div style={{fontSize: '12px', color: '#8B5CF6'}}>
                  💡 {tone.reasoning}
                </div>
              </div>
            </label>
          ))}
        </div>
      );
    }

    // ETAPA 6: Selecionar Dores e Benefícios
    if (currentStep === 6) {
      if (!Array.isArray(pains) || pains.length === 0 || !Array.isArray(benefits) || benefits.length === 0) {
        return (
          <div style={{textAlign: 'center', padding: '48px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>💔</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', color: '#6B7280'}}>Loading pains & benefits...</div>
          </div>
        );
      }
      
      return (
        <div style={{display: 'grid', gap: '24px'}}>
          <div style={{backgroundColor: '#FEF2F2', padding: '16px', borderRadius: '8px'}}>
            <h3 style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '12px', color: '#DC2626'}}>💔 Dores Específicas</h3>
            <div style={{display: 'grid', gap: '8px'}}>
              {pains.map(pain => (
                <label key={pain} style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer'}}>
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
            <h3 style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '12px', color: '#16A34A'}}>✨ Benefícios Específicos</h3>
            <div style={{display: 'grid', gap: '8px'}}>
              {benefits.map(benefit => (
                <label key={benefit} style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer'}}>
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

    // ETAPA 7: Escolher Formato Visual
    if (currentStep === 7) {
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
              🎬 IA sugeriu formatos ESPECÍFICOS baseados na persona (incluindo lip-sync de programas reais)
            </p>
          </div>
          
          {formats.map(format => (
            <div
              key={format.id}
              onClick={() => updateFormData('selectedFormat', format.name)}
              style={{
                padding: '16px',
                border: formData.selectedFormat === format.name ? '2px solid #3B82F6' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedFormat === format.name ? '#EFF6FF' : 'white'
              }}
            >
              <div style={{display: 'flex', gap: '12px', alignItems: 'start'}}>
                <div style={{fontSize: '32px'}}>{format.emoji}</div>
                <div style={{flex: 1}}>
                  <div style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '4px'}}>{format.name}</div>
                  <div style={{fontSize: '13px', color: '#4B5563', marginBottom: '8px'}}>{format.description}</div>
                  {format.specificExample && (
                    <div style={{fontSize: '12px', color: '#059669', fontStyle: 'italic', marginBottom: '8px'}}>
                      💡 {format.specificExample}
                    </div>
                  )}
                  <div style={{display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px'}}>
                    <span style={{fontSize: '11px', backgroundColor: '#DBEAFE', padding: '4px 8px', borderRadius: '12px'}}>
                      {format.platformBestFor}
                    </span>
                    <span style={{fontSize: '11px', backgroundColor: format.difficulty === 'Easy' ? '#D1FAE5' : format.difficulty === 'Medium' ? '#FEF3C7' : '#FEE2E2', padding: '4px 8px', borderRadius: '12px'}}>
                      {format.difficulty}
                    </span>
                    <span style={{fontSize: '11px', backgroundColor: '#D1FAE5', fontWeight: 'bold', padding: '4px 8px', borderRadius: '12px'}}>
                      Score: {format.conversionScore}/10
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    // ETAPA 8: Framework
    if (currentStep === 8) {
      return (
        <div style={{display: 'grid', gap: '16px'}}>
          <label style={{
            display: 'flex',
            gap: '12px',
            padding: '16px',
            border: formData.frameworkChoice === 'framework' ? '2px solid #8B5CF6' : '2px solid #E5E7EB',
            borderRadius: '8px',
            cursor: 'pointer'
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
                  style={{width: '100%', padding: '8px', border: '1px solid #D1D5DB', borderRadius: '6px'}}
                >
                  <option value="">Select...</option>
                  <option value="PAS">PAS</option>
                  <option value="AIDA">AIDA</option>
                  <option value="BAB">Before-After-Bridge</option>
                </select>
              )}
            </div>
          </label>
        </div>
      );
    }

    // ETAPA 9: Configurações Finais
    if (currentStep === 9) {
      return (
        <div>
          <label style={{display: 'block', marginBottom: '8px'}}>Max Words: {formData.maxWords}</label>
          <input
            type="range"
            min="100"
            max="500"
            step="50"
            value={formData.maxWords}
            onChange={(e) => updateFormData('maxWords', parseInt(e.target.value))}
            style={{width: '100%'}}
          />
        </div>
      );
    }

    return <div>Step {currentStep}</div>;
  };

  const stepTitles = [
    'Niche',
    'Choose Persona',
    'Select Avatar',
    'Select Angles',
    'Choose Tone',
    'Pains & Benefits',
    'Visual Format',
    'Framework',
    'Final Settings',
    'Generate'
  ];

  // Review Page
  if (currentStep === totalSteps) {
    const persona = personas.find(p => p.id === formData.selectedPersona);
    const avatar = avatars.find(a => a.id === formData.selectedAvatar);
    
    return (
      <div style={{minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '32px'}}>
        <div style={{maxWidth: '1024px', margin: '0 auto'}}>
          <div style={{backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', padding: '32px'}}>
            <h2 style={{fontSize: '32px', fontWeight: 'bold', marginBottom: '24px', textAlign: 'center'}}>✨ Review & Generate</h2>
            
            <div style={{backgroundColor: '#F9FAFB', padding: '16px', borderRadius: '12px', marginBottom: '24px'}}>
              <h3 style={{fontWeight: 'bold', marginBottom: '12px'}}>Selected:</h3>
              <div style={{fontSize: '14px', lineHeight: '1.8'}}>
                • Persona: {persona?.name}<br/>
                • Avatar: {avatar?.name} {avatar?.isCelebrity ? '⭐' : ''}<br/>
                • Angles: {formData.selectedAngles?.length || 0}<br/>
                • Format: {formData.selectedFormat}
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
              <h3 style={{fontSize: '24px', fontWeight: 'bold', color: '#10B981', marginBottom: '16px'}}>✅ Script Generated!</h3>
              <textarea
                value={generatedScript}
                onChange={(e) => setGeneratedScript(e.target.value)}
                style={{width: '100%', padding: '16px', border: '2px solid #D1FAE5', borderRadius: '8px', fontSize: '14px', fontFamily: 'Georgia, serif', lineHeight: '1.6'}}
                rows="20"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedScript);
                  alert('Copied!');
                }}
                style={{marginTop: '16px', width: '100%', backgroundColor: '#10B981', color: 'white', padding: '12px', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer'}}
              >
                📋 Copy to Clipboard
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{minHeight: '100vh', backgroundColor: '#F9FAFB'}}>
      {isLoading && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999}}>
          <div style={{backgroundColor: 'white', padding: '32px', borderRadius: '16px', textAlign: 'center', maxWidth: '400px'}}>
            <div style={{fontSize: '48px', marginBottom: '16px'}}>🤖</div>
            <div style={{fontSize: '18px', fontWeight: 'bold', marginBottom: '8px'}}>AI Working...</div>
            <div style={{fontSize: '14px', color: '#6B7280', whiteSpace: 'pre-line'}}>{loadingMessage}</div>
          </div>
        </div>
      )}
      
      <header style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px'}}>
        <div style={{maxWidth: '1280px', margin: '0 auto'}}>
          <h1 style={{fontSize: '28px', fontWeight: 'bold'}}>✨ Creative Forge AI</h1>
          <p style={{fontSize: '14px', opacity: 0.9}}>AI-Powered Consultive System</p>
        </div>
      </header>

      <div style={{backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'}}>
        <div style={{maxWidth: '1280px', margin: '0 auto', padding: '16px'}}>
          <div style={{marginBottom: '8px', display: 'flex', justifyContent: 'space-between'}}>
            <span style={{fontSize: '14px', fontWeight: '500'}}>Step {currentStep} of {totalSteps}</span>
            <span style={{fontSize: '14px', color: '#6B7280'}}>{Math.round((currentStep / totalSteps) * 100)}%</span>
          </div>
          <div style={{width: '100%', backgroundColor: '#E5E7EB', borderRadius: '9999px', height: '8px'}}>
            <div style={{background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', height: '8px', borderRadius: '9999px', width: `${(currentStep / totalSteps) * 100}%`, transition: 'width 0.3s'}} />
          </div>
        </div>
      </div>

      <div style={{maxWidth: '1280px', margin: '0 auto', padding: '32px 16px'}}>
        <div style={{backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '32px'}}>
          <h2 style={{fontSize: '24px', fontWeight: 'bold', marginBottom: '24px'}}>{stepTitles[currentStep - 1]}</h2>
          
          {renderStep()}

          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #E5E7EB'}}>
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              style={{padding: '12px 24px', backgroundColor: '#E5E7EB', borderRadius: '8px', border: 'none', fontWeight: '500', cursor: currentStep === 1 ? 'not-allowed' : 'pointer', opacity: currentStep === 1 ? 0.5 : 1}}
            >
              ← Back
            </button>
            
            <button
              onClick={() => setCurrentStep(Math.min(totalSteps, currentStep + 1))}
              style={{padding: '12px 24px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderRadius: '8px', border: 'none', fontWeight: '500', cursor: 'pointer'}}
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
