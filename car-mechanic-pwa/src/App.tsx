import { useState } from 'react';
import { Activity, MessageSquare, DollarSign } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { AIChat } from './components/AIChat';
import { DealEvaluator } from './components/DealEvaluator';

type Tab = 'dashboard' | 'chat' | 'evaluator';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Tab Navigation */}
      <nav className="bg-slate-900 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${
                activeTab === 'dashboard'
                  ? 'text-emerald-500'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <Activity size={20} />
              <span>Dashboard</span>
              {activeTab === 'dashboard' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${
                activeTab === 'chat'
                  ? 'text-emerald-500'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <MessageSquare size={20} />
              <span>AI Chat</span>
              {activeTab === 'chat' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('evaluator')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors relative ${
                activeTab === 'evaluator'
                  ? 'text-emerald-500'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              <DollarSign size={20} />
              <span>Deal Evaluator</span>
              {activeTab === 'evaluator' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="py-6">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'chat' && <AIChat />}
        {activeTab === 'evaluator' && <DealEvaluator />}
      </main>
    </div>
  );
}

export default App;
