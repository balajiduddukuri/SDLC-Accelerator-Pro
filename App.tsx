import React, { useState, useEffect } from 'react';
import { Button, Card, Badge, ToastContainer, ToastMessage } from './components/UIComponents';
import { SaveIcon, ShareIcon, StarIcon, CopyIcon, RobotIcon, RefreshIcon, SearchIcon, XIcon, ListIcon, PlusCircleIcon, TrashIcon, LightbulbIcon } from './components/Icons';
import { STATIC_PHASE_DATA, PROJECT_PRESETS, TRENDING_IDEAS } from './constants';
import { PhaseId, AppConfig, PhaseData, AIContentResponse, AppView, UserStory } from './types';
import { generateSDLCContent, generateUserStories } from './services/geminiService';

const PHASES: PhaseId[] = ['requirements', 'design', 'development', 'testing', 'deployment', 'maintenance'];

export default function App() {
  // --- State ---
  const [apiKey, setApiKey] = useState<string>('');
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [tempKey, setTempKey] = useState('');
  
  const [config, setConfig] = useState<AppConfig>({
    projectType: 'Mobile App',
    methodologyScore: 50,
    complexityScore: 3,
  });

  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [activePhase, setActivePhase] = useState<PhaseId>('requirements');
  const [activeTab, setActiveTab] = useState<'prompts' | 'checklist' | 'template' | 'examples' | 'metrics' | 'code'>('prompts');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  // AI State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiContent, setAiContent] = useState<Record<string, AIContentResponse>>({});

  // Backlog Generator State
  const [storyInput, setStoryInput] = useState({
    projectName: '',
    featureDescription: '',
    targetAudience: 'End Users'
  });
  const [generatedStories, setGeneratedStories] = useState<UserStory[]>([]);
  const [backlog, setBacklog] = useState<UserStory[]>([]);
  const [isGeneratingStories, setIsGeneratingStories] = useState(false);

  // Initialize
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedProject = params.get('project');
    const sharedMethodology = params.get('methodology');
    const sharedComplexity = params.get('complexity');

    if (sharedProject) {
        setConfig({
            projectType: decodeURIComponent(sharedProject),
            methodologyScore: sharedMethodology ? parseInt(sharedMethodology, 10) : 50,
            complexityScore: sharedComplexity ? parseInt(sharedComplexity, 10) : 3,
        });
    } else {
        const savedConfig = localStorage.getItem('sdlc_config');
        if (savedConfig) setConfig(JSON.parse(savedConfig));
    }
    
    const savedFavs = localStorage.getItem('sdlc_favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));

    const savedBacklog = localStorage.getItem('sdlc_backlog');
    if (savedBacklog) setBacklog(JSON.parse(savedBacklog));

    if (process.env.API_KEY) {
        setApiKey(process.env.API_KEY);
    }
  }, []);

  // --- Toast Helpers ---
  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // --- Handlers ---
  const handlePresetClick = (preset: typeof PROJECT_PRESETS[0]) => {
    setConfig({
      projectType: preset.name,
      methodologyScore: preset.methodology,
      complexityScore: preset.complexity
    });
    addToast(`Applied preset: ${preset.name}`, 'info');
  };

  const handleFavoriteToggle = (id: number) => {
    const newFavs = favorites.includes(id) 
      ? favorites.filter(f => f !== id) 
      : [...favorites, id];
    setFavorites(newFavs);
    localStorage.setItem('sdlc_favorites', JSON.stringify(newFavs));
    
    if(!favorites.includes(id)) {
        addToast("Added to favorites", 'success');
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast("Copied to clipboard", 'success');
  };

  const handleGenerateAI = async () => {
    if (!apiKey) {
      setShowApiKeyInput(true);
      return;
    }

    setIsGenerating(true);
    const cacheKey = `${activePhase}-${config.projectType}-${config.methodologyScore}-${config.complexityScore}`;
    
    if (aiContent[cacheKey]) {
      setIsGenerating(false);
      addToast("Content loaded from cache", 'info');
      return;
    }

    try {
      const result = await generateSDLCContent(apiKey, config, activePhase, STATIC_PHASE_DATA[activePhase].title);
      if (result) {
        setAiContent(prev => ({ ...prev, [cacheKey]: result }));
        addToast("New content generated successfully", 'success');
      }
    } catch (e) {
      addToast("Failed to generate content. Check API key.", 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateStories = async () => {
    if (!apiKey) {
        setShowApiKeyInput(true);
        return;
    }
    if (!storyInput.featureDescription) {
        addToast("Please describe a feature first", 'error');
        return;
    }

    setIsGeneratingStories(true);
    try {
        const stories = await generateUserStories(apiKey, config, storyInput);
        setGeneratedStories(stories);
        addToast(`Generated ${stories.length} stories`, 'success');
    } catch (e) {
        addToast("Failed to generate stories", 'error');
    } finally {
        setIsGeneratingStories(false);
    }
  };

  const addToBacklog = (story: UserStory) => {
      const newBacklog = [...backlog, story];
      setBacklog(newBacklog);
      localStorage.setItem('sdlc_backlog', JSON.stringify(newBacklog));
      setGeneratedStories(prev => prev.filter(s => s.id !== story.id));
      addToast("Story added to backlog", 'success');
  };

  const removeFromBacklog = (id: string) => {
      const newBacklog = backlog.filter(s => s.id !== id);
      setBacklog(newBacklog);
      localStorage.setItem('sdlc_backlog', JSON.stringify(newBacklog));
      addToast("Story removed", 'info');
  };

  const handleSaveApiKey = () => {
    if(tempKey.trim().length > 0) {
        setApiKey(tempKey);
        setShowApiKeyInput(false);
        addToast("API Key saved securely", 'success');
    }
  };
  
  const handleSaveConfig = () => {
    localStorage.setItem('sdlc_config', JSON.stringify(config));
    addToast("Configuration saved locally", 'success');
  };

  const handleShareConfig = () => {
    const params = new URLSearchParams();
    params.set('project', config.projectType);
    params.set('methodology', config.methodologyScore.toString());
    params.set('complexity', config.complexityScore.toString());
    
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    
    navigator.clipboard.writeText(url).then(() => {
        addToast("Share link copied to clipboard", 'success');
    });
  };

  const handleApplyIdea = (title: string, description: string) => {
    setStoryInput({
        ...storyInput,
        projectName: title,
        featureDescription: description
    });
    addToast("Trending idea applied", 'info');
  };

  // --- Content Logic ---
  const getPhaseContent = (): PhaseData => {
    const cacheKey = `${activePhase}-${config.projectType}-${config.methodologyScore}-${config.complexityScore}`;
    const aiData = aiContent[cacheKey];
    const staticData = STATIC_PHASE_DATA[activePhase];

    if (aiData) {
      return {
        ...staticData,
        prompts: { ...staticData.prompts, agile: aiData.prompts, waterfall: aiData.prompts },
        checklist: aiData.checklist,
        metrics: aiData.metrics,
        template: aiData.template,
        codeSnippets: aiData.codeSnippets || [],
        quickPrompts: staticData.quickPrompts // Preserve static quick prompts even with AI content
      };
    }
    return staticData;
  };

  const currentContent = getPhaseContent();
  const methodologyKey = config.methodologyScore < 40 ? 'agile' : config.methodologyScore > 60 ? 'waterfall' : 'agile';
  const displayPrompts = aiContent[`${activePhase}-${config.projectType}-${config.methodologyScore}-${config.complexityScore}`] 
    ? currentContent.prompts.agile 
    : currentContent.prompts[methodologyKey];

  const filteredPrompts = displayPrompts.filter(p => 
    p.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const methodologyLabel = config.methodologyScore < 40 ? 'Agile-Heavy' : config.methodologyScore > 60 ? 'Waterfall-Heavy' : 'Balanced';
  const complexityLabel = ['Very Simple', 'Simple', 'Medium', 'Complex', 'Very Complex'][config.complexityScore - 1];

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-primary-100 selection:text-primary-900">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setCurrentView('dashboard')}>
            <span className="text-2xl transform group-hover:scale-110 transition-transform">🚀</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900 tracking-tight leading-none">SDLC Accelerator <span className="text-primary-600">Pro</span></h1>
              <p className="text-[10px] text-gray-500 font-medium tracking-wide uppercase">AI-Powered Workflow</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Segmented Control View Switcher */}
             <div className="hidden md:flex bg-gray-100/80 p-1 rounded-lg border border-gray-200">
                <button 
                    onClick={() => setCurrentView('dashboard')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
                        currentView === 'dashboard' 
                        ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Dashboard
                </button>
                <button 
                    onClick={() => setCurrentView('backlog')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200 flex items-center gap-2 ${
                        currentView === 'backlog' 
                        ? 'bg-white text-gray-900 shadow-sm ring-1 ring-black/5' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <ListIcon />
                    Stories & Backlog
                </button>
             </div>

             {!apiKey ? (
                 <Button variant="outline" size="sm" onClick={() => setShowApiKeyInput(true)} className="hidden sm:flex">
                    Connect Gemini AI
                 </Button>
             ) : (
                 <Badge color="green">Gemini Connected</Badge>
             )}
            
            <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={handleSaveConfig} title="Save">
                    <SaveIcon />
                </Button>
                <Button variant="ghost" size="sm" onClick={handleShareConfig} title="Share">
                    <ShareIcon />
                </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile View Switcher (Visible only on small screens) */}
      <div className="md:hidden px-4 py-3 bg-white border-b border-gray-200 flex gap-2">
          <Button 
            variant={currentView === 'dashboard' ? 'primary' : 'secondary'} 
            className="flex-1"
            onClick={() => setCurrentView('dashboard')}
          >
            Dashboard
          </Button>
          <Button 
            variant={currentView === 'backlog' ? 'primary' : 'secondary'} 
            className="flex-1"
            onClick={() => setCurrentView('backlog')}
          >
            Stories
          </Button>
      </div>

      {/* API Key Modal */}
      {showApiKeyInput && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md p-6 shadow-2xl ring-1 ring-black/5">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900">Configure AI Access</h3>
                    <button onClick={() => setShowApiKeyInput(false)} className="text-gray-400 hover:text-gray-600"><XIcon /></button>
                </div>
                <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                    Enter your Google Gemini API key to enable dynamic content generation. 
                    Your key is stored locally in your browser and is never sent to our servers.
                </p>
                <input 
                    type="password" 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2.5 mb-6 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                    placeholder="Enter key starting with AIza..."
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                />
                <div className="flex justify-end gap-3">
                    <Button variant="secondary" onClick={() => setShowApiKeyInput(false)}>Cancel</Button>
                    <Button onClick={handleSaveApiKey}>Save & Enable</Button>
                </div>
            </Card>
        </div>
      )}

      {/* DASHBOARD VIEW */}
      {currentView === 'dashboard' && (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Configuration Sidebar */}
          <div className="lg:col-span-3 space-y-6">
            <Card className="p-5 sticky top-24 shadow-sm border-gray-200">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                <span className="text-xl">⚙️</span>
                <h2 className="text-base font-bold text-gray-900">Project Config</h2>
              </div>
              
              {/* Presets */}
              <div className="mb-8">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 block">Project Type</label>
                <div className="flex flex-col gap-2">
                  {PROJECT_PRESETS.map(preset => (
                    <button
                      key={preset.id}
                      onClick={() => handlePresetClick(preset)}
                      className={`text-sm px-3 py-2.5 rounded-lg border text-left transition-all duration-200 flex justify-between items-center ${
                        config.projectType === preset.name
                          ? 'border-primary-500 bg-primary-50 text-primary-800 font-semibold shadow-sm'
                          : 'border-transparent hover:bg-gray-50 text-gray-600'
                      }`}
                    >
                      {preset.name}
                      {config.projectType === preset.name && <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {/* Sliders */}
                <div>
                  <div className="flex justify-between mb-2 items-center">
                    <label className="text-xs font-bold text-gray-500 uppercase">Methodology</label>
                    <Badge color={config.methodologyScore < 40 ? 'green' : config.methodologyScore > 60 ? 'blue' : 'yellow'}>
                      {methodologyLabel}
                    </Badge>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={config.methodologyScore}
                    onChange={(e) => setConfig({ ...config, methodologyScore: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600 hover:accent-primary-700"
                  />
                </div>

                <div>
                  <div className="flex justify-between mb-2 items-center">
                    <label className="text-xs font-bold text-gray-500 uppercase">Complexity</label>
                    <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">{complexityLabel}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={config.complexityScore}
                    onChange={(e) => setConfig({ ...config, complexityScore: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600 hover:accent-primary-700"
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* Phase Workflow Navigation (Stepper Style) */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-2 overflow-x-auto hide-scrollbar">
                <div className="flex items-center min-w-max px-2">
                    {PHASES.map((phase, idx) => (
                        <div key={phase} className="flex items-center">
                            <button
                                onClick={() => {
                                    setActivePhase(phase);
                                    setSearchQuery('');
                                }}
                                className={`group relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                    activePhase === phase
                                    ? 'bg-primary-50 text-primary-700 ring-1 ring-primary-200 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                            >
                                <span className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] border ${
                                    activePhase === phase ? 'border-primary-300 bg-white text-primary-600' : 'border-gray-300 text-gray-400'
                                }`}>
                                    {idx + 1}
                                </span>
                                {STATIC_PHASE_DATA[phase].title}
                            </button>
                            {idx < PHASES.length - 1 && (
                                <div className="w-6 h-px bg-gray-200 mx-1"></div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content Card */}
            <Card className="min-h-[600px] flex flex-col border-0 shadow-lg shadow-gray-200/50 ring-1 ring-gray-200">
                {/* Content Header */}
                <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-white to-gray-50/50 rounded-t-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center text-2xl">
                                {currentContent.icon}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">{currentContent.title} Phase</h2>
                                <p className="text-sm text-gray-500 mt-0.5">{currentContent.description}</p>
                            </div>
                        </div>
                        {apiKey && (
                            <Button 
                                onClick={handleGenerateAI} 
                                disabled={isGenerating}
                                variant="outline"
                                className={`transition-all ${isGenerating ? 'opacity-70 cursor-wait' : 'hover:bg-primary-50'}`}
                            >
                                <RefreshIcon spinning={isGenerating} />
                                {isGenerating ? 'Analyzing...' : 'Refresh with AI'}
                            </Button>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 px-8 bg-white">
                    <nav className="-mb-px flex space-x-8 overflow-x-auto">
                        {(['prompts', 'checklist', 'template', 'examples', 'metrics', 'code'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all ${
                                    activeTab === tab
                                    ? 'border-primary-500 text-primary-700'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tab Content */}
                <div className="p-8 flex-1 bg-gray-50/30">
                    
                    {activeTab === 'prompts' && (
                        <div className="space-y-5">
                            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
                                <div className="relative w-full sm:max-w-md group">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-primary-500 transition-colors">
                                        <SearchIcon />
                                    </div>
                                    <input
                                        type="text"
                                        className="block w-full pl-10 pr-10 py-2.5 border border-gray-200 rounded-lg leading-5 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-400 sm:text-sm transition-all shadow-sm"
                                        placeholder="Filter prompts..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery('')}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                                        >
                                            <XIcon />
                                        </button>
                                    )}
                                </div>
                                <div className="flex-shrink-0">
                                    <Button size="sm" variant="ghost" onClick={() => handleCopy(filteredPrompts.map(p => p.text).join('\n\n'))}>
                                        <CopyIcon /> Copy All
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4">
                                {filteredPrompts.length > 0 ? (
                                    filteredPrompts.map((prompt, idx) => (
                                        <div key={prompt.id || idx} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-200 transition-all duration-300 group">
                                            <div className="flex justify-between items-start gap-4 mb-3">
                                                <Badge color="blue">{prompt.category}</Badge>
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                                                    <button 
                                                        onClick={() => handleFavoriteToggle(prompt.id)}
                                                        className="p-1.5 hover:bg-yellow-50 rounded-md transition-colors text-yellow-400"
                                                    >
                                                        <StarIcon filled={favorites.includes(prompt.id)} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleCopy(prompt.text)}
                                                        className="p-1.5 hover:bg-gray-100 rounded-md transition-colors text-gray-400 hover:text-gray-600"
                                                    >
                                                        <CopyIcon />
                                                    </button>
                                                </div>
                                            </div>
                                            <p className="text-gray-800 leading-relaxed text-sm font-medium">"{prompt.text}"</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-16 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                                        <p>No prompts found matching "{searchQuery}"</p>
                                        <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')} className="mt-2 text-primary-600">
                                            Clear Search
                                        </Button>
                                    </div>
                                )}
                            </div>

                            {/* Quick Templates Section */}
                            {currentContent.quickPrompts && currentContent.quickPrompts.length > 0 && (
                                <div className="mt-8 border-t border-gray-200 pt-6">
                                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <span>⚡</span> Quick Templates
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {currentContent.quickPrompts.map((qp, idx) => (
                                            <div 
                                                key={idx}
                                                onClick={() => handleCopy(qp)}
                                                className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-sm text-indigo-900 cursor-pointer hover:bg-indigo-50 hover:border-indigo-200 transition-all duration-200 flex justify-between items-center group shadow-sm hover:shadow"
                                            >
                                                <span className="truncate mr-2 font-medium">{qp}</span>
                                                <span className="text-indigo-300 group-hover:text-indigo-500 transition-colors">
                                                    <CopyIcon />
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'checklist' && (
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden divide-y divide-gray-100">
                            {currentContent.checklist.map((item, idx) => (
                                <div key={idx} className="flex items-start p-4 hover:bg-gray-50 transition-colors group">
                                    <div className="flex items-center h-5">
                                        <input 
                                            type="checkbox" 
                                            className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded cursor-pointer transition-colors" 
                                            id={`check-${idx}`}
                                        />
                                    </div>
                                    <label htmlFor={`check-${idx}`} className="ml-3 block text-sm text-gray-700 cursor-pointer select-none group-hover:text-gray-900">
                                        {item}
                                    </label>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'template' && (
                        <div className="relative group">
                            <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button size="sm" variant="secondary" onClick={() => handleCopy(currentContent.template)}>
                                    <CopyIcon /> Copy Markdown
                                </Button>
                            </div>
                            <pre className="bg-slate-900 text-gray-300 p-6 rounded-xl overflow-x-auto text-sm font-mono leading-relaxed whitespace-pre-wrap shadow-inner border border-slate-800">
                                {currentContent.template}
                            </pre>
                        </div>
                    )}

                    {activeTab === 'examples' && (
                         <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="text-xs font-bold text-gray-400 mb-6 uppercase tracking-wider">Real World Applications</h3>
                            <div className="prose prose-sm prose-blue max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">
                                {currentContent.examples}
                            </div>
                        </div>
                    )}

                    {activeTab === 'metrics' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {currentContent.metrics.map((metric, idx) => (
                                <div key={idx} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center justify-center text-center group">
                                    <span className="text-4xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">{metric.value}</span>
                                    <span className="text-sm font-semibold text-gray-700">{metric.label}</span>
                                    <span className="text-xs text-gray-400 mt-1 uppercase tracking-wide">{metric.unit}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'code' && (
                        <div className="space-y-6">
                            {(currentContent.codeSnippets && currentContent.codeSnippets.length > 0) ? (
                                currentContent.codeSnippets.map((snippet, idx) => (
                                    <div key={idx} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <Badge color="purple">{snippet.language}</Badge>
                                                <span className="text-sm font-medium text-gray-700">{snippet.description}</span>
                                            </div>
                                            <Button size="sm" variant="ghost" onClick={() => handleCopy(snippet.code)}>
                                                <CopyIcon />
                                            </Button>
                                        </div>
                                        <div className="p-0 overflow-x-auto bg-slate-900">
                                            <pre className="p-4 text-sm font-mono text-gray-300 leading-relaxed">
                                                <code>{snippet.code}</code>
                                            </pre>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-16 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                                    <p className="mb-4">No code snippets available for this phase.</p>
                                    <Button variant="outline" size="sm" onClick={handleGenerateAI} disabled={!apiKey}>
                                        Generate with AI
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </Card>

          </div>
        </div>
      </main>
      )}

      {/* BACKLOG VIEW */}
      {currentView === 'backlog' && (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex flex-col lg:flex-row gap-8">
                  
                  {/* Left Column: Generator */}
                  <div className="w-full lg:w-1/3 space-y-6">
                    {/* Trending Ideas */}
                    <Card className="p-6 bg-gradient-to-br from-indigo-50 to-white border-indigo-100 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                <span className="text-yellow-500"><LightbulbIcon /></span> 
                                Inspiration
                            </h2>
                            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{config.projectType}</span>
                        </div>
                        <div className="space-y-3">
                            {(TRENDING_IDEAS[config.projectType] || TRENDING_IDEAS['Custom']).map((idea, idx) => (
                                <button 
                                    key={idx} 
                                    onClick={() => handleApplyIdea(idea.title, idea.description)}
                                    className="w-full text-left p-3 bg-white rounded-lg border border-indigo-100/50 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all group"
                                >
                                    <div className="font-semibold text-gray-800 text-xs mb-1 group-hover:text-indigo-600">{idea.title}</div>
                                    <p className="text-[11px] text-gray-500 leading-snug line-clamp-2">{idea.description}</p>
                                </button>
                            ))}
                        </div>
                    </Card>

                    <Card className="p-6 border-t-4 border-t-primary-500">
                        <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <span>✨</span> Generator Input
                        </h2>
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Project Name</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow"
                                    value={storyInput.projectName}
                                    onChange={(e) => setStoryInput({...storyInput, projectName: e.target.value})}
                                    placeholder="e.g. E-Commerce Mobile App"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">Feature Description</label>
                                <textarea 
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none h-32 transition-shadow resize-none"
                                    value={storyInput.featureDescription}
                                    onChange={(e) => setStoryInput({...storyInput, featureDescription: e.target.value})}
                                    placeholder="Describe the feature in detail..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">User Persona</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-shadow"
                                    value={storyInput.targetAudience}
                                    onChange={(e) => setStoryInput({...storyInput, targetAudience: e.target.value})}
                                    placeholder="e.g. Guest Shopper"
                                />
                            </div>
                            
                            <Button 
                                className="w-full justify-center py-2.5" 
                                onClick={handleGenerateStories}
                                disabled={isGeneratingStories}
                            >
                                {isGeneratingStories ? (
                                    <>
                                        <RefreshIcon spinning /> Generating...
                                    </>
                                ) : (
                                    <>
                                        <RobotIcon /> Generate User Stories
                                    </>
                                )}
                            </Button>
                        </div>
                    </Card>

                    <Card className="p-0 overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                            <h2 className="text-sm font-bold text-gray-900">Saved Backlog</h2>
                            <Badge color="gray">{backlog.length}</Badge>
                        </div>
                        {backlog.length === 0 ? (
                            <div className="p-8 text-center text-gray-400 text-xs">
                                Backlog is empty.
                            </div>
                        ) : (
                            <div className="max-h-[400px] overflow-y-auto p-2 space-y-2">
                                {backlog.map((story) => (
                                    <div key={story.id} className="p-3 bg-white rounded-lg border border-gray-100 shadow-sm text-sm group hover:border-gray-300 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="font-medium text-gray-900 line-clamp-1">{story.title}</div>
                                            <button onClick={() => removeFromBacklog(story.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                        <div className="flex gap-2">
                                            <Badge color={story.priority === 'High' ? 'red' : story.priority === 'Medium' ? 'yellow' : 'green'}>{story.priority}</Badge>
                                            <span className="text-xs text-gray-400 flex items-center">{story.storyPoints} pts</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        {backlog.length > 0 && (
                             <div className="p-2 border-t border-gray-100 bg-gray-50">
                                <button onClick={() => {
                                    const csvContent = "data:text/csv;charset=utf-8," + backlog.map(b => `${b.title},${b.storyPoints},${b.priority}`).join("\n");
                                    const encodedUri = encodeURI(csvContent);
                                    const link = document.createElement("a");
                                    link.setAttribute("href", encodedUri);
                                    link.setAttribute("download", "backlog.csv");
                                    document.body.appendChild(link);
                                    link.click();
                                }} className="w-full text-center text-xs text-primary-600 hover:text-primary-800 font-medium py-1">Download CSV</button>
                             </div>
                        )}
                    </Card>
                  </div>

                  {/* Right Column: Results */}
                  <div className="w-full lg:w-2/3">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Generated Stories</h2>
                        {generatedStories.length > 0 && (
                            <Button variant="ghost" size="sm" onClick={() => setGeneratedStories([])} className="text-red-500 hover:bg-red-50 hover:text-red-600 border-red-100">
                                Clear Results
                            </Button>
                        )}
                    </div>
                    
                    {generatedStories.length === 0 && !isGeneratingStories && (
                        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-12 text-center text-gray-500">
                            <div className="flex justify-center mb-4 text-gray-200">
                                <span className="transform scale-150"><ListIcon /></span>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">Ready to Brainstorm</h3>
                            <p className="mt-2 text-sm text-gray-400 max-w-sm mx-auto">Fill out the project details on the left and hit generate to create detailed, prioritized user stories.</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6">
                        {generatedStories.map((story) => (
                            <div key={story.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-lg transition-shadow duration-300 relative group">
                                <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 mb-5">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-gray-900 mb-2">{story.title}</h3>
                                        <div className="flex gap-2">
                                            <Badge color={story.priority === 'High' ? 'red' : story.priority === 'Medium' ? 'yellow' : 'green'}>
                                                {story.priority} Priority
                                            </Badge>
                                            <Badge color="blue">{story.storyPoints} Points</Badge>
                                        </div>
                                    </div>
                                    <Button onClick={() => addToBacklog(story)} size="sm" className="whitespace-nowrap shadow-none ring-1 ring-primary-600">
                                        <PlusCircleIcon /> Add to Backlog
                                    </Button>
                                </div>

                                <div className="bg-gray-50/50 rounded-lg p-4 mb-5 text-sm text-gray-700 space-y-1.5 border border-gray-100">
                                    <p><span className="font-semibold text-gray-900 w-16 inline-block">As a</span> {story.asA}</p>
                                    <p><span className="font-semibold text-gray-900 w-16 inline-block">I want</span> {story.iWant}</p>
                                    <p><span className="font-semibold text-gray-900 w-16 inline-block">So that</span> {story.soThat}</p>
                                </div>

                                <div>
                                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Acceptance Criteria</h4>
                                    <ul className="space-y-2">
                                        {story.acceptanceCriteria.map((criteria, i) => (
                                            <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                                                <span className="text-primary-400 mt-1">•</span>
                                                {criteria}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                  </div>
              </div>
          </main>
      )}
    </div>
  );
}