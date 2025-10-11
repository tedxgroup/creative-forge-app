const renderStep = () => {
  try {
    console.log('Step atual:', currentStep);
    
    // Teste básico
    return (
      <div style={{padding: '40px', backgroundColor: 'lightblue'}}>
        <h1>TESTE - Step {currentStep}</h1>
        <p>Personas: {personas.length}</p>
        <p>Avatars: {avatars.length}</p>
        <p>Tones: {tones.length}</p>
      </div>
    );
  } catch (error) {
    console.error('❌ Erro no renderStep:', error);
    return (
      <div style={{padding: '40px', backgroundColor: 'red', color: 'white'}}>
        <h1>ERRO: {error.message}</h1>
        <pre>{error.stack}</pre>
      </div>
    );
  }
};
  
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
