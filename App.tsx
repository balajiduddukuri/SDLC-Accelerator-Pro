import React, { useState, useEffect, useCallback } from 'react';
import { Button, Card, Badge } from './components/UIComponents';
import { SaveIcon, DownloadIcon, ShareIcon, StarIcon, CopyIcon, RobotIcon, RefreshIcon, SearchIcon, XIcon, ListIcon, PlusCircleIcon, TrashIcon, CodeIcon } from './components/Icons';
import { STATIC_PHASE_DATA, PROJECT_PRESETS } from './constants';
import { PhaseId, AppConfig, PromptItem, PhaseData, AIContentResponse, AppView, UserStory } from './types';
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
  
  // AI State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiContent, setAiContent] = useState<Record<string, AIContentResponse>>({}); // Cache by phase + config hash

  // Backlog Generator State
  const [storyInput, setStoryInput] = useState({
    projectName: '',
    featureDescription: '',
    targetAudience: 'End Users'
  });
  const [generatedStories, setGeneratedStories] = useState<UserStory[]>([]);
  const [backlog, setBacklog] = useState<UserStory[]>([]);
  const [isGeneratingStories, setIsGeneratingStories] = useState(false);

  // Initialize from local storage
  useEffect(() => {
    const savedConfig = localStorage.getItem('sdlc_config');
    if (savedConfig) setConfig(JSON.parse(savedConfig));
    
    const savedFavs = localStorage.getItem('sdlc_favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));

    const savedBacklog = localStorage.getItem('sdlc_backlog');
    if (savedBacklog) setBacklog(JSON.parse(savedBacklog));

    // Check for env key
    if (process.env.API_KEY) {
        setApiKey(process.env.API_KEY);
    }
  }, []);

  // --- Handlers ---

  const handlePresetClick = (preset: typeof PROJECT_PRESETS[0]) => {
    setConfig({
      projectType: preset.name,
      methodologyScore: preset.methodology,
      complexityScore: preset.complexity
    });
  };

  const handleFavoriteToggle = (id: number) => {
    const newFavs = favorites.includes(id) 
      ? favorites.filter(f => f !== id) 
      : [...favorites, id];
    setFavorites(newFavs);
    localStorage.setItem('sdlc_favorites', JSON.stringify(newFavs));
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add toast here
  };

  const handleGenerateAI = async () => {
    if (!apiKey) {
      setShowApiKeyInput(true);
      return;
    }

    setIsGenerating(true);
    const cacheKey = `${activePhase}-${config.projectType}-${config.methodologyScore}-${config.complexityScore}`;
    
    if (aiContent[cacheKey]) {
      // Already cached
      setIsGenerating(false);
      return;
    }

    try {
      const result = await generateSDLCContent(apiKey, config, activePhase, STATIC_PHASE_DATA[activePhase].title);
      if (result) {
        setAiContent(prev => ({
          ...prev,
          [cacheKey]: result
        }));
      }
    } catch (e) {
      alert("Failed to generate content. Please check your API key.");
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
        alert("Please describe a feature first.");
        return;
    }

    setIsGeneratingStories(true);
    try {
        const stories = await generateUserStories(apiKey, config, storyInput);
        setGeneratedStories(stories);
    } catch (e) {
        alert("Failed to generate stories.");
    } finally {
        setIsGeneratingStories(false);
    }
  };

  const addToBacklog = (story: UserStory) => {
      const newBacklog = [...backlog, story];
      setBacklog(newBacklog);
      localStorage.setItem('sdlc_backlog', JSON.stringify(newBacklog));
      // Remove from generated list to avoid duplicates visually
      setGeneratedStories(prev => prev.filter(s => s.id !== story.id));
  };

  const removeFromBacklog = (id: string) => {
      const newBacklog = backlog.filter(s => s.id !== id);
      setBacklog(newBacklog);
      localStorage.setItem('sdlc_backlog', JSON.stringify(newBacklog));
  };

  const handleSaveApiKey = () => {
    if(tempKey.trim().length > 0) {
        setApiKey(tempKey);
        setShowApiKeyInput(false);
    }
  };

  // --- Helpers ---

  const getPhaseContent = (): PhaseData => {
    // If we have AI content for this exact configuration, merge it in
    const cacheKey = `${activePhase}-${config.projectType}-${config.methodologyScore}-${config.complexityScore}`;
    const aiData = aiContent[cacheKey];
    const staticData = STATIC_PHASE_DATA[activePhase];

    if (aiData) {
      return {
        ...staticData,
        prompts: {
          ...staticData.prompts,
          // Overwrite the specific methodology prompts based on score, or just replace both for simplicity in this view
          agile: aiData.prompts, 
          waterfall: aiData.prompts
        },
        checklist: aiData.checklist,
        metrics: aiData.metrics,
        template: aiData.template,
        codeSnippets: aiData.codeSnippets || []
      };
    }

    return staticData;
  };

  const currentContent = getPhaseContent();
  
  // Determine which static prompts to show if no AI
  const methodologyKey = config.methodologyScore < 40 ? 'agile' : config.methodologyScore > 60 ? 'waterfall' : 'agile';
  const displayPrompts = aiContent[`${activePhase}-${config.projectType}-${config.methodologyScore}-${config.complexityScore}`] 
    ? currentContent.prompts.agile // If AI, it's just one list
    : currentContent.prompts[methodologyKey];

  // Filter prompts based on search query
  const filteredPrompts = displayPrompts.filter(p => 
    p.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const methodologyLabel = config.methodologyScore < 40 ? 'Agile-Heavy' : config.methodologyScore > 60 ? 'Waterfall-Heavy' : 'Balanced';
  const complexityLabel = ['Very Simple', 'Simple', 'Medium', 'Complex', 'Very Complex'][config.complexityScore - 1];

  return (
    <div className="min-h-screen pb-12 bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
            <span className="text-2xl">🚀</span>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight hidden sm:block">SDLC Accelerator Pro</h1>
          </div>
          
          <div className="flex items-center gap-4">
             {/* View Switcher */}
             <div className="flex bg-gray-100 rounded-lg p-1">
                <button 
                    onClick={() => setCurrentView('dashboard')}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${currentView === 'dashboard' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    Dashboard
                </button>
                <button 
                    onClick={() => setCurrentView('backlog')}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-1.5 ${currentView === 'backlog' ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    <ListIcon />
                    Stories
                </button>
             </div>

             {!apiKey ? (
                 <Button variant="outline" size="sm" onClick={() => setShowApiKeyInput(true)}>
                    Enable AI Features
                 </Button>
             ) : (
                 <Badge color="green">AI Enabled</Badge>
             )}
            
            <div className="flex gap-2 hidden sm:flex">
                <Button variant="secondary" size="sm" onClick={() => alert("Saved to local storage")}>
                <SaveIcon />
                </Button>
            </div>
          </div>
        </div>
      </header>

      {/* API Key Modal */}
      {showApiKeyInput && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md p-6">
                <h3 className="text-lg font-bold mb-2">Enter Gemini API Key</h3>
                <p className="text-sm text-gray-600 mb-4">To enable dynamic generation of prompts and user stories, please provide your Google Gemini API key. It will not be stored on any server.</p>
                <input 
                    type="password" 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="AIza..."
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                    <Button variant="ghost" onClick={() => setShowApiKeyInput(false)}>Cancel</Button>
                    <Button onClick={handleSaveApiKey}>Save Key</Button>
                </div>
            </Card>
        </div>
      )}

      {/* Main Dashboard View */}
      {currentView === 'dashboard' && (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar: Configuration */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span>⚙️</span> Configuration
              </h2>
              
              {/* Presets */}
              <div className="mb-6">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 block">Project Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {PROJECT_PRESETS.map(preset => (
                    <button
                      key={preset.id}
                      onClick={() => handlePresetClick(preset)}
                      className={`text-sm px-3 py-2 rounded-lg border transition-all text-left ${
                        config.projectType === preset.name
                          ? 'border-primary-600 bg-primary-50 text-primary-700 font-medium ring-1 ring-primary-600'
                          : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {/* Methodology Slider */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-700">Methodology</label>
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
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Agile</span>
                    <span>Waterfall</span>
                  </div>
                </div>

                {/* Complexity Slider */}
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="text-sm font-medium text-gray-700">Complexity</label>
                    <span className="text-sm font-medium text-gray-900">{complexityLabel}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={config.complexityScore}
                    onChange={(e) => setConfig({ ...config, complexityScore: parseInt(e.target.value) })}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Low</span>
                    <span>High</span>
                  </div>
                </div>
              </div>

              {/* Preferences Summary */}
              <div className="mt-8 pt-6 border-t border-gray-100">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Session Stats</h3>
                <div className="space-y-2 text-sm">
                   <div className="flex justify-between">
                     <span className="text-gray-600">Favorites</span>
                     <span className="font-medium">{favorites.length}</span>
                   </div>
                   <div className="flex justify-between">
                     <span className="text-gray-600">Backlog Items</span>
                     <span className="font-medium text-primary-600">{backlog.length}</span>
                   </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Content: Phases & Details */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Phase Navigation */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-1 overflow-x-auto">
                <div className="flex space-x-1 min-w-max">
                    {PHASES.map(phase => (
                        <button
                            key={phase}
                            onClick={() => {
                                setActivePhase(phase);
                                setSearchQuery('');
                            }}
                            className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                                activePhase === phase
                                ? 'bg-slate-850 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                        >
                            {STATIC_PHASE_DATA[phase].title}
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Card */}
            <Card className="min-h-[600px] flex flex-col">
                {/* Content Header */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="text-3xl">{currentContent.icon}</span>
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">{currentContent.title} Phase</h2>
                                <p className="text-sm text-gray-500">{currentContent.description}</p>
                            </div>
                        </div>
                        {apiKey && (
                            <Button 
                                onClick={handleGenerateAI} 
                                disabled={isGenerating}
                                variant="outline"
                                className={isGenerating ? 'opacity-70' : ''}
                            >
                                <RefreshIcon spinning={isGenerating} />
                                {isGenerating ? 'Generating...' : 'Refresh with AI'}
                            </Button>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 px-6">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto">
                        {(['prompts', 'checklist', 'template', 'examples', 'metrics', 'code'] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === tab
                                    ? 'border-primary-500 text-primary-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tab Content */}
                <div className="p-6 flex-1 bg-gray-50/50">
                    
                    {activeTab === 'prompts' && (
                        <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-4">
                                <div className="relative w-full sm:max-w-md">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                                        <SearchIcon />
                                    </div>
                                    <input
                                        type="text"
                                        className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition duration-150 ease-in-out"
                                        placeholder="Search prompts by keyword..."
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

                            {filteredPrompts.length > 0 ? (
                                filteredPrompts.map((prompt, idx) => (
                                    <div key={prompt.id || idx} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow group">
                                        <div className="flex justify-between items-start gap-4 mb-3">
                                            <Badge color="blue">{prompt.category}</Badge>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => handleFavoriteToggle(prompt.id)}
                                                    className="p-1.5 hover:bg-gray-100 rounded-md transition-colors"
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
                                        <p className="text-gray-800 leading-relaxed font-medium">"{prompt.text}"</p>
                                        <div className="mt-4 flex gap-2">
                                            <Button size="sm" variant="secondary" className="text-xs">
                                                <RobotIcon /> Use in Chat
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10 text-gray-500">
                                    <p>No prompts found matching "{searchQuery}"</p>
                                    <Button variant="ghost" size="sm" onClick={() => setSearchQuery('')} className="mt-2 text-primary-600">
                                        Clear Search
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'checklist' && (
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            {currentContent.checklist.map((item, idx) => (
                                <div key={idx} className="flex items-start p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
                                    <input 
                                        type="checkbox" 
                                        className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded cursor-pointer" 
                                        id={`check-${idx}`}
                                    />
                                    <label htmlFor={`check-${idx}`} className="ml-3 block text-sm text-gray-700 cursor-pointer select-none">
                                        {item}
                                    </label>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'template' && (
                        <div className="relative">
                            <div className="absolute top-2 right-2 z-10">
                                <Button size="sm" variant="secondary" onClick={() => handleCopy(currentContent.template)}>
                                    <CopyIcon /> Copy Markdown
                                </Button>
                            </div>
                            <pre className="bg-slate-850 text-gray-300 p-6 rounded-xl overflow-x-auto text-sm font-mono leading-relaxed whitespace-pre-wrap shadow-inner">
                                {currentContent.template}
                            </pre>
                        </div>
                    )}

                    {activeTab === 'examples' && (
                         <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Real World Scenarios</h3>
                            <div className="prose prose-sm prose-blue max-w-none text-gray-600 whitespace-pre-wrap">
                                {currentContent.examples}
                            </div>
                        </div>
                    )}

                    {activeTab === 'metrics' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {currentContent.metrics.map((metric, idx) => (
                                <div key={idx} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center text-center">
                                    <span className="text-3xl font-bold text-primary-600 mb-1">{metric.value}</span>
                                    <span className="text-sm font-medium text-gray-900">{metric.label}</span>
                                    <span className="text-xs text-gray-500 mt-1">{metric.unit}</span>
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
                                            <div>
                                                <h4 className="font-semibold text-sm text-gray-800">{snippet.description}</h4>
                                                <span className="text-xs text-gray-500 uppercase">{snippet.language}</span>
                                            </div>
                                            <Button size="sm" variant="ghost" onClick={() => handleCopy(snippet.code)}>
                                                <CopyIcon /> Copy
                                            </Button>
                                        </div>
                                        <div className="p-0 overflow-x-auto">
                                            <pre className="p-4 text-sm font-mono bg-slate-850 text-gray-300 leading-relaxed">
                                                <code>{snippet.code}</code>
                                            </pre>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10 text-gray-500">
                                    <p>No code snippets available for this phase.</p>
                                    <Button variant="ghost" size="sm" className="mt-2 text-primary-600" onClick={handleGenerateAI}>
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

      {/* Story Generator & Backlog View */}
      {currentView === 'backlog' && (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex flex-col lg:flex-row gap-8">
                  
                  {/* Generator Input Section */}
                  <div className="w-full lg:w-1/3 space-y-6">
                    <Card className="p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <span>✨</span> Story Generator
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                    value={storyInput.projectName}
                                    onChange={(e) => setStoryInput({...storyInput, projectName: e.target.value})}
                                    placeholder="e.g. E-Commerce Mobile App"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Feature Description</label>
                                <textarea 
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none h-32"
                                    value={storyInput.featureDescription}
                                    onChange={(e) => setStoryInput({...storyInput, featureDescription: e.target.value})}
                                    placeholder="Describe the feature you want to generate stories for. E.g. A user checkout flow including payment and shipping address selection."
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience / Persona</label>
                                <input 
                                    type="text" 
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                                    value={storyInput.targetAudience}
                                    onChange={(e) => setStoryInput({...storyInput, targetAudience: e.target.value})}
                                    placeholder="e.g. Guest Shopper"
                                />
                            </div>
                            
                            <Button 
                                className="w-full justify-center" 
                                onClick={handleGenerateStories}
                                disabled={isGeneratingStories}
                            >
                                <RobotIcon />
                                {isGeneratingStories ? 'Generating Stories...' : 'Generate User Stories'}
                            </Button>
                        </div>
                    </Card>

                    <Card className="p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Saved Backlog</h2>
                        {backlog.length === 0 ? (
                            <div className="text-center text-gray-500 py-4 text-sm">
                                Your backlog is empty.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <div className="flex justify-between items-center text-xs text-gray-500 pb-2 border-b border-gray-100">
                                    <span>{backlog.length} items</span>
                                    <button onClick={() => {
                                        const csvContent = "data:text/csv;charset=utf-8," + backlog.map(b => `${b.title},${b.storyPoints},${b.priority}`).join("\n");
                                        const encodedUri = encodeURI(csvContent);
                                        const link = document.createElement("a");
                                        link.setAttribute("href", encodedUri);
                                        link.setAttribute("download", "backlog.csv");
                                        document.body.appendChild(link);
                                        link.click();
                                    }} className="text-primary-600 hover:text-primary-800">Export CSV</button>
                                </div>
                                <div className="max-h-96 overflow-y-auto space-y-2 pr-1">
                                    {backlog.map((story) => (
                                        <div key={story.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-sm group">
                                            <div className="flex justify-between items-start">
                                                <div className="font-medium text-gray-900 truncate pr-2">{story.title}</div>
                                                <button onClick={() => removeFromBacklog(story.id)} className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <TrashIcon />
                                                </button>
                                            </div>
                                            <div className="flex gap-2 mt-2">
                                                <Badge color={story.priority === 'High' ? 'red' : story.priority === 'Medium' ? 'yellow' : 'green'}>{story.priority}</Badge>
                                                <Badge color="gray">{story.storyPoints} pts</Badge>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </Card>
                  </div>

                  {/* Generated Stories Output Section */}
                  <div className="w-full lg:w-2/3">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Generated Results</h2>
                    
                    {generatedStories.length === 0 && !isGeneratingStories && (
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center text-gray-500">
                            <div className="flex justify-center mb-4 text-gray-300">
                                <ListIcon />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900">No stories generated yet</h3>
                            <p className="mt-2">Enter project details and click generate to create user stories.</p>
                        </div>
                    )}

                    <div className="space-y-4">
                        {generatedStories.map((story) => (
                            <div key={story.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-shadow">
                                <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4 mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">{story.title}</h3>
                                        <div className="flex gap-2 mt-1">
                                            <Badge color={story.priority === 'High' ? 'red' : story.priority === 'Medium' ? 'yellow' : 'green'}>
                                                {story.priority} Priority
                                            </Badge>
                                            <Badge color="blue">{story.storyPoints} Points</Badge>
                                        </div>
                                    </div>
                                    <Button onClick={() => addToBacklog(story)} size="sm">
                                        <PlusCircleIcon /> Add to Backlog
                                    </Button>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 mb-4 text-sm text-gray-700 space-y-2 border border-gray-100">
                                    <p><strong>As a</strong> {story.asA}</p>
                                    <p><strong>I want</strong> {story.iWant}</p>
                                    <p><strong>So that</strong> {story.soThat}</p>
                                </div>

                                <div>
                                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Acceptance Criteria</h4>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                                        {story.acceptanceCriteria.map((criteria, i) => (
                                            <li key={i}>{criteria}</li>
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