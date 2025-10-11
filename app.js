const { useState, useEffect } = React;
const { ChevronLeft, ChevronRight, Save, Loader, CheckCircle, Sparkles, TrendingUp } = lucide;

// CONFIGURAÇÃO - ALTERE AQUI A URL DO SEU BACKEND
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

  // PERSONAS MAPEADAS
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

  const getRecommendedAvatars = () => {
    if (!formData.selectedPersona) return allAvatars;
    return allAvatars;
  };

  const getRecommendedTone = () => {
    if (!formData.selectedAvatar) return null;
    const avatar = allAvatars.find(a => a.id === formData.selectedAvatar);
    return avatar?.tone || 'empathetic';
  };

  const getPersonaPains = () => {
    if (!formData.selectedPersona) return [];
    return painsByPersona[formData.selectedPersona] || [];
  };

  const getPersonaBenefits = () => {
    if (!formData.selectedPersona) return [];
    return benefitsByPersona[formData.selectedPersona] || [];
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
        throw new Error('Backend error');
      }

      const data = await response.json();
      console.log('✅ Script generated!');
      setGeneratedScript(data.content[0].text);
      
    } catch (error) {
      console.error('❌ Error:', error);
      alert('Error connecting to backend. Check console.');
      setGeneratedScript('ERROR: Could not connect to backend.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateFileName = () => {
    const persona = diabetesPersonas.find(p => p.id === formData.selectedPersona);
    return `Diabetes_${persona?.name.replace(/\s+/g, '')}_V1`;
  };

  const renderStep = () => {
    if (currentStep === 1) {
      return (
        <div className="space-y-6">
          <div className="bg-blue-50 p-6 rounded-lg border-2 border-blue-200">
            <h3 className="font-bold text-lg mb-2">Selected Niche</h3>
            <div className="text-3xl font-bold text-blue-600">Diabetes</div>
          </div>
        </div>
      );
    }
    
    if (currentStep === 2) {
      return (
        <div className="grid grid-cols-1 gap-3">
          {diabetesPersonas.map(persona => (
            <div
              key={persona.id}
              onClick={() => updateFormData('selectedPersona', persona.id)}
              className={`p-4 border-2 rounded-lg cursor-pointer ${formData.selectedPersona === persona.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
            >
              <div className="font-bold">{persona.name}</div>
              <div className="text-sm">{persona.situation}</div>
            </div>
          ))}
        </div>
      );
    }
    
    // Simplified rendering for other steps...
    return <div className="text-center py-8">Step {currentStep} - In Progress...</div>;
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
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
            <h2 className="text-3xl font-bold mb-6 text-center">📋 Review</h2>
            
            <div className="bg-gray-50 p-4 rounded mb-4">
              <h3 className="font-bold">Persona: {persona?.name}</h3>
            </div>
            
            <button
              onClick={generateScript}
              disabled={isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg font-bold text-xl"
            >
              {isGenerating ? 'Generating...' : 'GENERATE SCRIPT'}
            </button>
          </div>
          
          {generatedScript && (
            <div className="bg-white rounded-lg shadow-xl p-8">
              <h3 className="text-2xl font-bold mb-4 text-green-600">✅ Script Generated</h3>
              <textarea
                value={generatedScript}
                className="w-full px-4 py-3 border-2 rounded-lg"
                rows="20"
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
        <h1 className="text-2xl font-bold">Creative Forge AI</h1>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6">{stepTitles[currentStep - 1]}</h2>
          
          {renderStep()}

          <div className="flex justify-between mt-8 pt-6 border-t">
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              className="px-6 py-3 bg-gray-200 rounded-lg disabled:opacity-50"
            >
              ← Back
            </button>
            
            <button
              onClick={() => setCurrentStep(Math.min(totalSteps, currentStep + 1))}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg"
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