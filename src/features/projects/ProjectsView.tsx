import React, { useState } from 'react';
import { useData } from '../../hooks/useData';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { ProgressBar } from '../../components/common/ProgressBar';
import {
  FolderGit2,
  CheckCircle2,
  Circle,
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const ProjectsView: React.FC = () => {
  const { aiProjects, toggleAIProjectMilestone, updateAIProject } = useData();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(aiProjects[0]?.id || 'proj-pdf-rag');

  const selectedProject = aiProjects.find(p => p.id === selectedProjectId) || aiProjects[0];

  const handleMilestoneClick = async (milestoneId: string) => {
    if (!selectedProject) return;
    await toggleAIProjectMilestone(selectedProject.id, milestoneId);

    const milestone = selectedProject.milestones.find(m => m.id === milestoneId);
    if (milestone && !milestone.completed) {
      try {
        confetti({
          particleCount: 40,
          spread: 50,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-pink-400 mb-1">
            <span>Portfolio Flagship Implementations</span>
            <span>•</span>
            <span>RAG & Multi-Agent Architecture</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            AI Projects Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Build production-grade systems to showcase deep engineering competence in interviews.
          </p>
        </div>

        {/* Project Selector Pills */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
          {aiProjects.map(proj => (
            <button
              key={proj.id}
              onClick={() => setSelectedProjectId(proj.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedProjectId === proj.id
                  ? 'bg-pink-600 text-white shadow-md shadow-pink-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {proj.title} ({proj.progressPercentage}%)
            </button>
          ))}
        </div>
      </div>

      {selectedProject && (
        <div className="space-y-5">
          {/* Project Details Banner */}
          <Card className="p-5 sm:p-6 bg-gradient-to-tr from-slate-900 via-slate-900 to-pink-950/20 border-pink-500/20">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <Badge variant="purple" size="sm">
                    {selectedProject.status === 'completed' ? 'Completed' : 'In Progress'}
                  </Badge>
                  <span className="text-xs font-semibold text-pink-400">{selectedProject.tagline}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {selectedProject.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {selectedProject.description}
                </p>

                {/* Tech Stack Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  {selectedProject.techStack.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Progress Box */}
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 shrink-0 w-full lg:w-64 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Milestone Completion
                </span>
                <div className="text-3xl font-extrabold text-pink-400 my-1">
                  {selectedProject.progressPercentage}%
                </div>
                <p className="text-xs text-slate-400 mb-2">
                  {selectedProject.milestones.filter(m => m.completed).length} of {selectedProject.milestones.length} tasks completed
                </p>
                <ProgressBar
                  progress={selectedProject.progressPercentage}
                  colorClass="bg-pink-500"
                  heightClass="h-2"
                />
              </div>
            </div>

            {/* Architecture Overview */}
            <div className="mt-5 pt-4 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                <Layers size={14} className="text-pink-400" />
                <span>Architecture Data Flow</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 leading-relaxed overflow-x-auto">
                {selectedProject.architectureOverview}
              </div>
            </div>
          </Card>

          {/* Individual Milestone Checklist */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Implementation Milestones
                </h3>
                <span className="text-xs text-slate-500">
                  (Click any milestone to toggle status)
                </span>
              </div>
              <span className="text-xs font-semibold text-pink-400">
                {selectedProject.milestones.filter(m => m.completed).length}/{selectedProject.milestones.length} Done
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {selectedProject.milestones.map((m, index) => (
                <div
                  key={m.id}
                  onClick={() => handleMilestoneClick(m.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    m.completed
                      ? 'bg-slate-950/40 border-slate-800/60 opacity-80'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className={`p-0.5 rounded transition-colors ${
                        m.completed ? 'text-pink-400' : 'text-slate-600 hover:text-slate-400'
                      }`}
                    >
                      {m.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                    <div>
                      <span className="text-[10px] text-slate-500 font-mono">Step {index + 1}</span>
                      <p className={`text-xs font-medium ${m.completed ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                        {m.title}
                      </p>
                    </div>
                  </div>

                  {m.completed && (
                    <span className="text-[10px] font-bold text-emerald-400 uppercase">
                      Done
                    </span>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
