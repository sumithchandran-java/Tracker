import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { DSAProblem, AITopic, GATETopic } from '../../types';
import {
  RotateCcw,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const RevisionCenterView: React.FC = () => {
  const {
    dsaProblems,
    aiTopics,
    gateTopics,
    updateDSAProblem,
    updateAITopic,
    updateGATETopic
  } = useData();

  const todayStr = new Date().toISOString().split('T')[0];
  const [activeTab, setActiveTab] = useState<'due' | 'upcoming' | 'all'>('due');

  // Overdue / Due Today items
  const dueDsa = dsaProblems.filter(
    p => (p.nextRevisionDate && p.nextRevisionDate <= todayStr) || p.status === 'Needs Revision'
  );

  const dueAi = aiTopics.filter(
    a => (a.revisionDate && a.revisionDate <= todayStr) || a.status === 'needs_revision'
  );

  const dueGate = gateTopics.filter(
    g => (g.revisionDate && g.revisionDate <= todayStr) || g.status === 'needs_revision'
  );

  const totalDueCount = dueDsa.length + dueAi.length + dueGate.length;

  // Upcoming revisions (next 7 days)
  const upcomingDsa = dsaProblems.filter(
    p => p.nextRevisionDate && p.nextRevisionDate > todayStr
  );

  // Spaced repetition progression: 1d -> 3d -> 7d -> 14d -> Mastered
  const advanceDSARevision = async (prob: DSAProblem) => {
    let nextInterval = 3;
    let nextStatus = prob.status;

    if (prob.revisionInterval === 1) nextInterval = 3;
    else if (prob.revisionInterval === 3) nextInterval = 7;
    else if (prob.revisionInterval === 7) nextInterval = 14;
    else if (prob.revisionInterval >= 14) {
      nextInterval = 30;
      nextStatus = 'Mastered';
    }

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + nextInterval);

    await updateDSAProblem({
      ...prob,
      status: nextStatus,
      revisionInterval: nextInterval,
      nextRevisionDate: nextDate.toISOString().split('T')[0]
    });

    try {
      confetti({ particleCount: 30, spread: 40, origin: { y: 0.6 } });
    } catch (e) {}
  };

  const postponeDSARevision = async (prob: DSAProblem, days = 1) => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + days);

    await updateDSAProblem({
      ...prob,
      nextRevisionDate: nextDate.toISOString().split('T')[0]
    });
  };

  const markAITopicRevised = async (topic: AITopic) => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 7);

    await updateAITopic({
      ...topic,
      status: 'completed',
      confidence: Math.min(5, topic.confidence + 1),
      revisionDate: nextDate.toISOString().split('T')[0]
    });

    try {
      confetti({ particleCount: 30, spread: 40, origin: { y: 0.6 } });
    } catch (e) {}
  };

  const markGATETopicRevised = async (topic: GATETopic) => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 7);

    await updateGATETopic({
      ...topic,
      status: 'completed',
      confidence: Math.min(5, topic.confidence + 1),
      revisionDate: nextDate.toISOString().split('T')[0]
    });

    try {
      confetti({ particleCount: 30, spread: 40, origin: { y: 0.6 } });
    } catch (e) {}
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1">
            <span>Spaced Repetition Engine (1d • 3d • 7d • 14d)</span>
            <span>•</span>
            <span>Active Recall</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Revision Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Systematically revisit weak problems and core topics before forgetting curves degrade retention.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          <button
            onClick={() => setActiveTab('due')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'due'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Due Today ({totalDueCount})
          </button>
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'upcoming'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Upcoming ({upcomingDsa.length})
          </button>
        </div>
      </div>

      {activeTab === 'due' ? (
        totalDueCount === 0 ? (
          <Card className="p-10 text-center text-slate-400">
            <CheckCircle2 size={36} className="mx-auto text-emerald-400 mb-2" />
            <h3 className="text-base font-bold text-white">All Revisions Cleared!</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              You are completely caught up with your spaced repetition schedule. Excellent consistency!
            </p>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* DSA Revisions Due */}
            {dueDsa.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                    DSA Problems Due for Revision ({dueDsa.length})
                  </h3>
                  <span className="text-[11px] text-slate-400">Advance interval on solve</span>
                </div>

                <div className="space-y-3">
                  {dueDsa.map(prob => (
                    <Card key={prob.id} className="p-4 bg-slate-900/90 border-slate-800">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/30">
                              {prob.difficulty}
                            </span>
                            <span className="text-xs text-slate-400">{prob.topic}</span>
                            <span className="text-xs text-slate-600">•</span>
                            <span className="text-[10px] text-amber-400 font-mono">
                              Interval: {prob.revisionInterval}d
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white">{prob.name}</h4>
                            {prob.url && (
                              <a
                                href={prob.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-400 hover:text-blue-400"
                              >
                                <ExternalLink size={13} />
                              </a>
                            )}
                          </div>
                          {prob.approach && (
                            <p className="text-xs text-slate-300 font-mono text-[11px]">
                              Approach: {prob.approach}
                            </p>
                          )}
                          {prob.mistakes && (
                            <p className="text-xs text-rose-300 text-[11px]">
                              Past Mistake: {prob.mistakes}
                            </p>
                          )}
                        </div>

                        {/* Revision Action Buttons */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => advanceDSARevision(prob)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
                          >
                            <CheckCircle2 size={14} />
                            <span>Mark Revised</span>
                          </button>
                          <button
                            onClick={() => postponeDSARevision(prob, 1)}
                            className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs transition-colors"
                          >
                            Postpone 1d
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* AI Concepts Due */}
            {dueAi.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                  AI Concepts Due for Revision ({dueAi.length})
                </h3>
                <div className="space-y-3">
                  {dueAi.map(ai => (
                    <Card key={ai.id} className="p-4 bg-slate-900/90 border-slate-800">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[10px] text-purple-400 font-bold uppercase">
                            Section {ai.sectionNumber} • {ai.sectionTitle}
                          </span>
                          <h4 className="text-sm font-bold text-white">{ai.title}</h4>
                          <p className="text-xs text-slate-400">
                            Confidence: {ai.confidence}/5 ★
                          </p>
                        </div>

                        <button
                          onClick={() => markAITopicRevised(ai)}
                          className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/20 transition-all flex items-center gap-1.5 shrink-0"
                        >
                          <CheckCircle2 size={14} />
                          <span>Mark Revised (+1 ★)</span>
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* GATE Topics Due */}
            {dueGate.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-orange-400 uppercase tracking-wider">
                  GATE Core CS Topics Due for Revision ({dueGate.length})
                </h3>
                <div className="space-y-3">
                  {dueGate.map(gate => (
                    <Card key={gate.id} className="p-4 bg-slate-900/90 border-slate-800">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[10px] text-orange-400 font-bold uppercase">
                            {gate.subject}
                          </span>
                          <h4 className="text-sm font-bold text-white">{gate.topicName}</h4>
                          <p className="text-xs text-slate-400">
                            Accuracy: {gate.accuracy}% ({gate.pyqsCorrect}/{gate.pyqsAttempted} PYQs)
                          </p>
                        </div>

                        <button
                          onClick={() => markGATETopicRevised(gate)}
                          className="px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold shadow-md shadow-orange-600/20 transition-all flex items-center gap-1.5 shrink-0"
                        >
                          <CheckCircle2 size={14} />
                          <span>Mark Revised (+1 ★)</span>
                        </button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        /* Upcoming Tab */
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Upcoming Spaced Revisions
            </h3>
            <span className="text-xs text-slate-400">{upcomingDsa.length} problems queued</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingDsa.map(prob => (
              <Card key={prob.id} className="p-3.5 bg-slate-900/80">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Due: {prob.nextRevisionDate} ({prob.revisionInterval}d cycle)
                    </span>
                    <h4 className="text-xs font-bold text-white mt-0.5">{prob.name}</h4>
                    <span className="text-[10px] text-blue-400">{prob.topic}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-400">
                    {prob.status}
                  </span>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
