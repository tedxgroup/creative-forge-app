const { useState, useEffect } = React;

// CONFIGURAÇÃO - URL DO BACKEND
const BACKEND_URL = 'https://creative-forge-backend-tedxgroup.replit.app';

const CreativeForgeAI = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedScript, setGeneratedScript] = useState(null);
  
  const totalSteps = 9;
  
  const [formData, setFormData] = useState({
    niche: 'Diabetes',
    selectedPersona: null,
    selectedAvatar: null,
    selectedTone: null,
    selectedPains: [],
    selectedBenefits: [],
    selectedFormat: null,
    frameworkChoice: '',
    selectedFramework: '',
    referenceCopy: '',
    maxWords: 300,
  });

  const diabetesPersonas = [
    { id: 'scared-mom-40', name: 'Scared Mom 40+', age: 42, gender: 'Female', situation: 'Recently diagnosed pre-diabetic, gained weight after kids, scared of medication', identity: 'Always took care of everyone else, forgot about myself', pain: 'Fear of not seeing grandkids grow up, guilt about neglecting self-care', desire: 'Health/Energy - Want to be there for important moments', consciousness: 2 },
    { id: 'frustrated-veteran-50', name: 'Frustrated Veteran 50+', age: 54, gender: 'Male', situation: 'Type 2 for 8 years, tried everything, blood sugar still out of control', identity: 'Used to be strong and disciplined, now feel defeated', pain: 'Nothing works anymore, doctors just push more pills, feeling helpless', desire: 'Freedom/Autonomy - Want control back over my body', consciousness: 3 },
    { id: 'young-professional-35', name: 'Young Professional 35', age: 35, gender: 'Male', situation: 'Pre-diabetic diagnosis shocked him, family history of diabetes', identity: 'Career-focused, thought he was too young for this', pain: 'Terrified of ending up like dad (amputations), no time for complicated diets', desire: 'Status/Confidence - Want to reverse this before it defines me', consciousness: 2 }
  ];

  const allAvatars = [
    { id: 'survivor-transformation', name: 'Survivor (Transformation Story)', description: 'Former severe diabetic who reversed it completely', bestFor: ['frustrated-veteran-50'], tone: 'empathetic', emoji: '💪' },
    { id: 'worried-mother', name: 'Worried Mother/Wife', description: 'Takes care of everyone, now taking care of herself', bestFor: ['scared-mom-40'], tone: 'empathetic', emoji: '👩‍👧' },
    { id: 'everyday-person', name: 'Everyday Person (Relatable)', description: 'Regular person who found something that works', bestFor: ['young-professional-35'], tone: 'hopeful', emoji: '👤' }
  ];

  const allTones = [
    { id: 'empathetic', label: 'Empathetic/Vulnerable', example: 'I\'ve been exactly where you are...' },
    { id: 'hopeful', label: 'Hopeful/Inspiring', example: 'There\'s a better way...' }
  ];

  const painsByPersona = {
    'scared-mom-40': ['Fear of early death', 'Guilt about self-neglect', 'Weight gain after kids', 'No energy for family'],
    'frustrated-veteran-50': ['Nothing works anymore', 'Blood sugar out of control', 'Feeling defeated'],
    'young-professional-35': ['Too young for this', 'Family history haunting me', 'No time for complicated diets']
  };

  const benefitsByPersona = {
    'scared-mom-40': ['Energy to play with kids', 'Reverse pre-diabetes', 'Lose weight naturally'],
    'frustrated-veteran-50': ['Stable blood sugar finally', 'Get off some medications', 'Feel in control again'],
    'young-professional-35': ['Reverse diagnosis before too late', 'Simple routine that fits busy life']
  };

  const allFormats = [
    { id: 'talking-broll', name: 'Talking Head + B-roll', difficulty: 'Medium', emoji: '🎬' },
    { id: 'voiceover-full', name: 'Voiceover + B-roll Full', difficulty: 'Medium', emoji: '🎙️' },
    { id: 'ugc-simple', name: 'UGC Style (Simple)', difficulty: 'Easy', emoji: '📱' }
  ];

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const generateScript = async () => {
    setIsGenerating(true);
    
    const persona = diabetesPersonas.find(p => p.id === formData.selectedPersona);
    const avatar = allAvatars.find(a => a.id === formData.selectedAvatar);
    const tone = allTones.find(t => t.id === formData.selectedTone);
    
    if (!persona || !avatar || !tone) {
      alert('Please complete all steps before generating');
      setIsGenerating(false);
      return;
    }
    
    const selectedPains = formData.selectedPains || [];
    const selectedBenefits = formData.selectedBenefits || [];
    
    const prompt = `You are an elite Direct Response copywriter specializing in diabetes supplements for the US market.

PERSONA PROFILE:
- Name: ${persona.name}
- Age: ${persona.age}, ${persona.gender}
- Situation: ${persona.situation}
- Core Pain: ${persona.pain}

CREATIVE ELEMENTS:
- Avatar: ${avatar.name}
- Tone: ${tone.label}
- Format: ${formData.selectedFormat || 'Standard'}
- Pains: ${selectedPains.join(', ')}
- Benefits: ${selectedBenefits.join(', ')}

${formData.frameworkChoice === 'framework' ? `Framework: ${formData.selectedFramework}` : ''}

REQUIREMENTS:
1. English only (US market)
2. Maximum ${formData.maxWords} words
3. TWO hooks (one open, one closed)
4. Pure text - NO formatting

Generate the script now.`;

    try {
      console.log('🚀 Calling backend:', BACKEND_URL);
      
      const response = await fetch(`${BACKEND_URL}/api/generate-script`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Backend error');
      }

      const data = await response.json();
      console.log('✅ Script generated successfully!');
      setGeneratedScript(data.content[0].text);
      
    } catch (error) {
      console.error('❌ Error:', error);
      alert(`Error: ${error.message}\n\nCheck console for details.`);
      setGeneratedScript(`ERROR: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStep = () => {
    if (currentStep === 1) {
      return (
        <div className="space-y-6">
          <div style={{backgroundColor: '#EFF6FF', padding: '24px', borderRadius: '8px', border: '2px solid #BFDBFE'}}>
            <h3 style={{fontWeight: 'bold', fontSize: '18px', marginBottom: '8px'}}>Selected Niche</h3>
            <div style={{fontSize: '30px', fontWeight: 'bold', color: '#2563EB'}}>Diabetes</div>
          </div>
        </div>
      );
    }
    
    if (currentStep === 2) {
      return (
        <div style={{display: 'grid', gap: '12px'}}>
          {diabetesPersonas.map(persona => (
            <div
              key={persona.id}
              onClick={() => updateFormData('selectedPersona', persona.id)}
              style={{
                padding: '16px',
                border: formData.selectedPersona === persona.id ? '2px solid #3B82F6' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedPersona === persona.id ? '#EFF6FF' : 'white'
              }}
            >
              <div style={{fontWeight: 'bold', marginBottom: '4px'}}>{persona.name}</div>
              <div style={{fontSize: '14px', color: '#6B7280'}}>{persona.situation}</div>
            </div>
          ))}
        </div>
      );
    }

    if (currentStep === 3) {
      return (
        <div style={{display: 'grid', gap: '16px'}}>
          {allAvatars.map(avatar => (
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
              <div style={{fontSize: '32px', marginBottom: '8px'}}>{avatar.emoji}</div>
              <div style={{fontWeight: 'bold', marginBottom: '4px'}}>{avatar.name}</div>
              <div style={{fontSize: '12px', color: '#6B7280'}}>{avatar.description}</div>
            </div>
          ))}
        </div>
      );
    }

    if (currentStep === 4) {
      return (
        <div style={{display: 'grid', gap: '12px'}}>
          {allTones.map(tone => (
            <div
              key={tone.id}
              onClick={() => updateFormData('selectedTone', tone.id)}
              style={{
                padding: '16px',
                border: formData.selectedTone === tone.id ? '2px solid #8B5CF6' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedTone === tone.id ? '#F5F3FF' : 'white'
              }}
            >
              <div style={{fontWeight: 'bold'}}>{tone.label}</div>
              <div style={{fontSize: '14px', color: '#6B7280', fontStyle: 'italic'}}>Example: {tone.example}</div>
            </div>
          ))}
        </div>
      );
    }

    if (currentStep === 5) {
      const pains = painsByPersona[formData.selectedPersona] || [];
      const benefits = benefitsByPersona[formData.selectedPersona] || [];
      
      return (
        <div style={{display: 'grid', gap: '24px'}}>
          <div style={{backgroundColor: '#FEF2F2', padding: '16px', borderRadius: '8px', border: '1px solid #FECACA'}}>
            <h3 style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '12px', color: '#DC2626'}}>🎯 Pains</h3>
            <div style={{display: 'grid', gap: '8px'}}>
              {pains.map(pain => (
                <label key={pain} style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer'}}>
                  <input
                    type="checkbox"
                    checked={(formData.selectedPains || []).includes(pain)}
                    onChange={(e) => {
                      const current = formData.selectedPains || [];
                      const updated = e.target.checked 
                        ? [...current, pain]
                        : current.filter(p => p !== pain);
                      updateFormData('selectedPains', updated);
                    }}
                  />
                  <span style={{fontSize: '14px'}}>{pain}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div style={{backgroundColor: '#F0FDF4', padding: '16px', borderRadius: '8px', border: '1px solid #BBF7D0'}}>
            <h3 style={{fontWeight: 'bold', fontSize: '16px', marginBottom: '12px', color: '#16A34A'}}>✨ Benefits</h3>
            <div style={{display: 'grid', gap: '8px'}}>
              {benefits.map(benefit => (
                <label key={benefit} style={{display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', cursor: 'pointer'}}>
                  <input
                    type="checkbox"
                    checked={(formData.selectedBenefits || []).includes(benefit)}
                    onChange={(e) => {
                      const current = formData.selectedBenefits || [];
                      const updated = e.target.checked 
                        ? [...current, benefit]
                        : current.filter(b => b !== benefit);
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

    if (currentStep === 6) {
      return (
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px'}}>
          {allFormats.map(format => (
            <div
              key={format.id}
              onClick={() => updateFormData('selectedFormat', format.id)}
              style={{
                padding: '16px',
                border: formData.selectedFormat === format.id ? '2px solid #F59E0B' : '2px solid #E5E7EB',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: formData.selectedFormat === format.id ? '#FEF3C7' : 'white',
                textAlign: 'center'
              }}
            >
              <div style={{fontSize: '32px', marginBottom: '8px'}}>{format.emoji}</div>
              <div style={{fontWeight: 'bold', fontSize: '14px'}}>{format.name}</div>
              <div style={{fontSize: '12px', marginTop: '4px', color: '#6B7280'}}>{format.difficulty}</div>
            </div>
          ))}
        </div>
      );
    }

    if (currentStep === 7) {
      return (
        <div style={{padding: '24px', backgroundColor: '#EFF6FF', borderRadius: '8px'}}>
          <h3 style={{fontWeight: 'bold', fontSize: '18px', marginBottom: '12px'}}>📢 Hook Strategy</h3>
          <p style={{fontSize: '14px', color: '#4B5563'}}>Every ad will generate TWO hooks automatically:</p>
          <ul style={{marginTop: '12px', marginLeft: '20px', fontSize: '14px', lineHeight: '1.6'}}>
            <li><strong>Hook 1 (Open):</strong> Maximum reach, curiosity-driven</li>
            <li><strong>Hook 2 (Closed):</strong> Qualifies audience, mentions persona</li>
          </ul>
        </div>
      );
    }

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
              <div style={{fontWeight: 'bold', marginBottom: '4px'}}>Use Validated Framework</div>
              <div style={{fontSize: '14px', color: '#6B7280', marginBottom: '12px'}}>Choose from proven copywriting frameworks</div>
              
              {formData.frameworkChoice === 'framework' && (
                <select
                  value={formData.selectedFramework}
                  onChange={(e) => updateFormData('selectedFramework', e.target.value)}
                  style={{width: '100%', padding: '8px', border: '1px solid #D1D5DB', borderRadius: '6px'}}
                >
                  <option value="">Select framework...</option>
                  <option value="PAS">PAS (Problem-Agitate-Solution)</option>
                  <option value="AIDA">AIDA (Attention-Interest-Desire-Action)</option>
                  <option value="BAB">Before-After-Bridge</option>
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
            cursor: 'pointer'
          }}>
            <input
              type="radio"
              name="frameworkChoice"
              value="reference"
              checked={formData.frameworkChoice === 'reference'}
              onChange={(e) => updateFormData('frameworkChoice', e.target.value)}
            />
            <div style={{flex: 1}}>
              <div style={{fontWeight: 'bold', marginBottom: '4px'}}>Model Reference Copy</div>
              <div style={{fontSize: '14px', color: '#6B7280', marginBottom: '12px'}}>Paste winning ad - AI analyzes structure</div>
              
              {formData.frameworkChoice === 'reference' && (
                <textarea
                  value={formData.referenceCopy}
                  onChange={(e) => updateFormData('referenceCopy', e.target.value)}
                  style={{width: '100%', padding: '12px', border: '1px solid #D1D5DB', borderRadius: '6px', fontFamily: 'monospace', fontSize: '13px'}}
                  rows="8"
                  placeholder="Paste reference copy here..."
                />
              )}
            </div>
          </label>
        </div>
      );
    }

    if (currentStep === 9) {
      return (
        <div style={{display: 'grid', gap: '24px'}}>
          <div>
            <label style={{display: 'block', fontWeight: '500', marginBottom: '8px'}}>Maximum Word Count: {formData.maxWords}</label>
            <input
              type="range"
              min="100"
              max="500"
              step="50"
              value={formData.maxWords}
              onChange={(e) => updateFormData('maxWords', parseInt(e.target.value))}
              style={{width: '100%'}}
            />
            <div style={{display: 'flex', gap: '8px', marginTop: '8px'}}>
              {[150, 250, 300, 400, 500].map(count => (
                <button
                  key={count}
                  onClick={() => updateFormData('maxWords', count)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: formData.maxWords === count ? '#3B82F6' : '#E5E7EB',
                    color: formData.maxWords === count ? 'white' : 'black',
                    fontSize: '14px'
                  }}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
          
          <div style={{backgroundColor: '#ECFDF5', padding: '16px', borderRadius: '8px', border: '1px solid #BBF7D0'}}>
            <p style={{fontSize: '14px', color: '#16A34A'}}>✅ Ready to generate! Review your selections on the next page.</p>
          </div>
        </div>
      );
    }
    
    return <div style={{textAlign: 'center', padding: '32px'}}>Step {currentStep} - In Progress...</div>;
  };

  const stepTitles = [
    'Niche Selection',
    'Choose Persona',
    'Select Avatar',
    'Choose Tone',
    'Pains & Benefits',
    'Visual Format',
    'Hook Strategy',
    'Framework Choice',
    'Final Settings'
  ];

  if (currentStep === totalSteps) {
    const persona = diabetesPersonas.find(p => p.id === formData.selectedPersona);
    const avatar = allAvatars.find(a => a.id === formData.selectedAvatar);
    const tone = allTones.find(t => t.id === formData.selectedTone);
    
    return (
      <div style={{minHeight: '100vh', background: 'linear-gradient(to bottom right, #EFF6FF, #F5F3FF)', padding: '32px'}}>
        <div style={{maxWidth: '1024px', margin: '0 auto'}}>
          <div style={{backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', padding: '32px', marginBottom: '24px'}}>
            <h2 style={{fontSize: '30px', fontWeight: 'bold', marginBottom: '24px', textAlign: 'center'}}>📋 Review</h2>
            
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px'}}>
              <div style={{backgroundColor: '#EFF6FF', padding: '16px', borderRadius: '8px'}}>
                <h3 style={{fontWeight: 'bold', color: '#3B82F6', marginBottom: '8px'}}>PERSONA</h3>
                <div style={{fontSize: '14px'}}>
                  <div style={{fontWeight: 'bold'}}>{persona?.name}</div>
                  <div>{persona?.age}yo {persona?.gender}</div>
                </div>
              </div>
              
              <div style={{backgroundColor: '#ECFDF5', padding: '16px', borderRadius: '8px'}}>
                <h3 style={{fontWeight: 'bold', color: '#10B981', marginBottom: '8px'}}>AVATAR</h3>
                <div style={{fontSize: '14px'}}>
                  <div style={{fontWeight: 'bold'}}>{avatar?.name}</div>
                </div>
              </div>
              
              <div style={{backgroundColor: '#F5F3FF', padding: '16px', borderRadius: '8px'}}>
                <h3 style={{fontWeight: 'bold', color: '#8B5CF6', marginBottom: '8px'}}>SETTINGS</h3>
                <div style={{fontSize: '14px'}}>
                  <div>Max Words: {formData.maxWords}</div>
                  <div>Tone: {tone?.label}</div>
                </div>
              </div>
            </div>
            
            <div style={{display: 'grid', gap: '12px'}}>
              <button
                onClick={generateScript}
                disabled={isGenerating}
                style={{
                  width: '100%',
                  background: 'linear-gradient(to right, #3B82F6, #8B5CF6)',
                  color: 'white',
                  padding: '16px',
                  borderRadius: '12px',
                  border: 'none',
                  fontWeight: 'bold',
                  fontSize: '20px',
                  cursor: isGenerating ? 'not-allowed' : 'pointer',
                  opacity: isGenerating ? 0.7 : 1
                }}
              >
                {isGenerating ? '⏳ Generating...' : '✨ GENERATE SCRIPT'}
              </button>
              
              <button
                onClick={() => setCurrentStep(1)}
                style={{
                  width: '100%',
                  backgroundColor: '#E5E7EB',
                  color: '#374151',
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                ← Back to Edit
              </button>
            </div>
          </div>
          
          {generatedScript && (
            <div style={{backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', padding: '32px'}}>
              <h3 style={{fontSize: '24px', fontWeight: 'bold', marginBottom: '16px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '8px'}}>
                ✅ Script Generated Successfully
              </h3>
              
              <textarea
                value={generatedScript}
                onChange={(e) => setGeneratedScript(e.target.value)}
                style={{
                  width: '100%',
                  padding: '16px',
                  border: '2px solid #BBF7D0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  lineHeight: '1.6',
                  fontFamily: 'Georgia, serif'
                }}
                rows="20"
              />
              
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generatedScript);
                  alert('Script copied to clipboard!');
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
                📋 Copy Script to Clipboard
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{minHeight: '100vh', backgroundColor: '#F9FAFB'}}>
      <header style={{background: 'linear-gradient(to right, #3B82F6, #8B5CF6)', color: 'white', padding: '16px'}}>
        <div style={{maxWidth: '1280px', margin: '0 auto'}}>
          <h1 style={{fontSize: '24px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px'}}>
            ✨ Creative Forge AI
          </h1>
          <p style={{fontSize: '14px', opacity: 0.9}}>AI-Powered Direct Response Consultant</p>
        </div>
      </header>

      <div style={{backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'}}>
        <div style={{maxWidth: '1280px', margin: '0 auto', padding: '16px'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px'}}>
            <span style={{fontSize: '14px', fontWeight: '500'}}>Step {currentStep} of {totalSteps}</span>
            <span style={{fontSize: '14px', color: '#6B7280'}}>{Math.round((currentStep / totalSteps) * 100)}%</span>
          </div>
          <div style={{width: '100%', backgroundColor: '#E5E7EB', borderRadius: '9999px', height: '8px'}}>
            <div 
              style={{
                background: 'linear-gradient(to right, #3B82F6, #8B5CF6)',
                height: '8px',
                borderRadius: '9999px',
                width: `${(currentStep / totalSteps) * 100}%`,
                transition: 'width 0.3s'
              }}
            />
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
                background: 'linear-gradient(to right, #3B82F6, #8B5CF6)',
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
