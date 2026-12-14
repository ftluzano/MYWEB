import React, { useEffect, useRef, useState } from 'react';
import { ProjectWebsite } from '../types';
import {
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Bot,
  Heart,
  HeartPulse,
  Accessibility,
  BrainCircuit,
  ContactRound,
  Trophy,
  Sparkles,
  Lock,
  Globe,
  ArrowUpRight,
  Maximize2,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { gothicAudio } from '../utils/audioEngine';

interface WebsiteShowcaseProps {
  projects: ProjectWebsite[];
}

export const WebsiteShowcase: React.FC<WebsiteShowcaseProps> = ({ projects }) => {
  const featuredIndex = Math.max(0, projects.findIndex(project => project.id === 'quizzy'));
  const featuredRotation = -featuredIndex * 137.508;
  const [currentIndex, setCurrentIndex] = useState(featuredIndex);
  const [hasSelectedProject, setHasSelectedProject] = useState(false);
  const [orbitRotation, setOrbitRotation] = useState(featuredRotation);
  const [isOrbitDragging, setIsOrbitDragging] = useState(false);
  const [isOrbitInertial, setIsOrbitInertial] = useState(false);
  const [flyingProjectId, setFlyingProjectId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [iframeKey, setIframeKey] = useState(0);
  const orbitRotationRef = useRef(featuredRotation);
  const orbitDragRef = useRef({
    startX: 0,
    startRotation: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false
  });
  const orbitStageRef = useRef<HTMLDivElement | null>(null);
  const inertiaFrameRef = useRef<number | null>(null);
  const previewTimerRef = useRef<number | null>(null);
  const wheelResetTimerRef = useRef<number | null>(null);
  const settleWheelRotationRef = useRef<(() => void) | null>(null);
  const suppressOrbitClickRef = useRef(false);

  const current = projects[currentIndex] || projects[0];

  useEffect(() => () => {
    if (inertiaFrameRef.current !== null) cancelAnimationFrame(inertiaFrameRef.current);
    if (previewTimerRef.current !== null) window.clearTimeout(previewTimerRef.current);
    if (wheelResetTimerRef.current !== null) window.clearTimeout(wheelResetTimerRef.current);
  }, []);

  const updateOrbitRotation = (rotation: number) => {
    orbitRotationRef.current = rotation;
    setOrbitRotation(rotation);
  };

  useEffect(() => {
    const stage = orbitStageRef.current;
    if (!stage) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      if (inertiaFrameRef.current !== null) {
        cancelAnimationFrame(inertiaFrameRef.current);
        inertiaFrameRef.current = null;
      }

      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
          ? stage.clientHeight
          : 1;
      const wheelDelta = (event.deltaY || event.deltaX) * unit;
      const cappedDelta = Math.max(-120, Math.min(120, wheelDelta));
      if (cappedDelta === 0) return;

      setIsOrbitInertial(true);
      updateOrbitRotation(orbitRotationRef.current + cappedDelta * 0.75);

      if (wheelResetTimerRef.current !== null) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelResetTimerRef.current = null;
        setIsOrbitInertial(false);
        settleWheelRotationRef.current?.();
      }, 140);
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, []);

  const findNearestProjectIndex = (rotation: number) => {
    return projects.reduce((nearest, _, idx) => {
      const distance = Math.abs(
        ((idx * 137.508 + rotation + 180) % 360 + 360) % 360 - 180
      );
      const nearestDistance = Math.abs(
        ((nearest * 137.508 + rotation + 180) % 360 + 360) % 360 - 180
      );
      return distance < nearestDistance ? idx : nearest;
    }, 0);
  };

  const handleSelect = (idx: number, animateFromGlobe = false) => {
    const project = projects[idx];
    if (!project) return;

    if (wheelResetTimerRef.current !== null) {
      window.clearTimeout(wheelResetTimerRef.current);
      wheelResetTimerRef.current = null;
    }

    if (inertiaFrameRef.current !== null) {
      cancelAnimationFrame(inertiaFrameRef.current);
      inertiaFrameRef.current = null;
    }
    setIsOrbitInertial(false);

    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }

    if (projects.length > 0) {
      const target = -(idx * 137.508);
      const nearestTarget = target + 360 * Math.round((orbitRotationRef.current - target) / 360);
      updateOrbitRotation(nearestTarget);
    }

    if (idx !== currentIndex) {
      setCurrentIndex(idx);
      gothicAudio.playWarriorLinkSound();
    }

    const shouldAnimate = animateFromGlobe && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shouldAnimate) {
      setHasSelectedProject(false);
      setFlyingProjectId(project.id);
      previewTimerRef.current = window.setTimeout(() => {
        previewTimerRef.current = null;
        setFlyingProjectId(null);
        setHasSelectedProject(true);
        setIsLoading(true);
        setIframeKey(prev => prev + 1);
      }, 650);
    } else {
      setFlyingProjectId(null);
      const shouldReload = idx !== currentIndex || !hasSelectedProject;
      setHasSelectedProject(true);
      if (shouldReload) {
        setIsLoading(true);
        setIframeKey(prev => prev + 1);
      }
    }
  };

  settleWheelRotationRef.current = () => {
    handleSelect(findNearestProjectIndex(orbitRotationRef.current), true);
  };

  const handleOrbitPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.button !== 1) return;
    if (event.button === 1) event.preventDefault();
    if (wheelResetTimerRef.current !== null) {
      window.clearTimeout(wheelResetTimerRef.current);
      wheelResetTimerRef.current = null;
    }
    if (inertiaFrameRef.current !== null) {
      cancelAnimationFrame(inertiaFrameRef.current);
      inertiaFrameRef.current = null;
    }
    setIsOrbitInertial(false);

    const target = event.target instanceof HTMLElement
      ? event.target.closest<HTMLElement>('button') ?? event.currentTarget
      : event.currentTarget;
    target.setPointerCapture(event.pointerId);
    orbitDragRef.current = {
      startX: event.clientX,
      startRotation: orbitRotationRef.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false
    };
    setIsOrbitDragging(true);
  };

  const handleOrbitPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isOrbitDragging) return;
    const drag = orbitDragRef.current;
    const now = performance.now();
    const deltaX = event.clientX - drag.startX;
    const stepX = event.clientX - drag.lastX;
    const elapsed = Math.max(1, now - drag.lastTime);
    if (Math.abs(deltaX) > 4) drag.moved = true;
    if (drag.moved) {
      updateOrbitRotation(drag.startRotation + deltaX * 0.55);
      drag.velocity = Math.max(-0.45, Math.min(0.45, (stepX * 0.55) / elapsed));
    }
    drag.lastX = event.clientX;
    drag.lastTime = now;
  };

  const handleOrbitPointerUp = () => {
    if (!isOrbitDragging) return;
    setIsOrbitDragging(false);

    if (!orbitDragRef.current.moved || projects.length === 0) return;

    suppressOrbitClickRef.current = true;
    window.setTimeout(() => {
      suppressOrbitClickRef.current = false;
    }, 0);

    const settleOnNearestProject = () => {
      setIsOrbitInertial(false);
      inertiaFrameRef.current = null;
      handleSelect(findNearestProjectIndex(orbitRotationRef.current), true);
    };

    let velocity = orbitDragRef.current.velocity;
    if (Math.abs(velocity) < 0.01 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      settleOnNearestProject();
      return;
    }

    setIsOrbitInertial(true);
    let lastFrame = performance.now();
    const animateInertia = (now: number) => {
      const elapsed = Math.min(now - lastFrame, 50);
      lastFrame = now;
      updateOrbitRotation(orbitRotationRef.current + velocity * elapsed);
      velocity *= Math.pow(0.94, elapsed / 16.67);

      if (Math.abs(velocity) < 0.01) {
        settleOnNearestProject();
        return;
      }

      inertiaFrameRef.current = requestAnimationFrame(animateInertia);
    };
    inertiaFrameRef.current = requestAnimationFrame(animateInertia);
  };

  const handleOrbitCardClick = (idx: number) => {
    if (suppressOrbitClickRef.current) {
      suppressOrbitClickRef.current = false;
      return;
    }
    handleSelect(idx, true);
  };

  const handleOrbitKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      handleSelect((currentIndex - 1 + projects.length) % projects.length, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      handleSelect((currentIndex + 1) % projects.length, true);
    }
  };

  const handlePrev = () => {
    const nextIdx = currentIndex === 0 ? projects.length - 1 : currentIndex - 1;
    handleSelect(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = currentIndex === projects.length - 1 ? 0 : currentIndex + 1;
    handleSelect(nextIdx);
  };

  const handleReload = () => {
    setIsLoading(true);
    setIframeKey(prev => prev + 1);
    gothicAudio.playWarriorLinkSound();
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    gothicAudio.playWarriorLinkSound();
    setTimeout(() => setCopied(false), 2000);
  };

  const getProjectIcon = (id: string, size = "w-3.5 h-3.5") => {
    switch (id) {
      case 'school-anonymous':
        return <ShieldCheck className={size} />;
      case 'spill-it':
        return <Heart className={size} />;
      case 'damon-ai':
        return <Bot className={size} />;
      case 'damon-affection':
        return <Heart className={size} />;
      case 'quizzy':
        return <Trophy className={size} />;
      case 'araw-ai':
        return <Sparkles className={size} />;
      case 'pateros-health-connect':
        return <HeartPulse className={size} />;
      case 'accessi-learn':
        return <Accessibility className={size} />;
      case 'acadpulse-ai':
        return <BrainCircuit className={size} />;
      case 'valkyr-directory':
        return <ContactRound className={size} />;
      case 'damon-gw':
        return <Bot className={size} />;
      default:
        return <Globe className={size} />;
    }
  };

  return (
    <section id="featured-systems" className="w-full max-w-5xl mx-auto py-1">
      {/* Interactive Project Globe */}
      <div
        ref={orbitStageRef}
        className={`project-orbit-stage mb-4 ${isOrbitDragging ? 'is-dragging' : ''}`}
        aria-label="Project orbit selector. Drag, middle-drag, or scroll to rotate, or select a project card."
        aria-roledescription="project carousel"
        tabIndex={0}
        onKeyDown={handleOrbitKeyDown}
        onMouseDown={event => {
          if (event.button === 1) event.preventDefault();
        }}
        onPointerDown={handleOrbitPointerDown}
        onPointerMove={handleOrbitPointerMove}
        onPointerUp={handleOrbitPointerUp}
        onPointerCancel={handleOrbitPointerUp}
      >
        <div className="project-orbit-halo project-orbit-halo-one" />
        <div className="project-orbit-halo project-orbit-halo-two" />
        <div className="project-orbit-perspective">
          <div
            className={`project-orbit-ring ${isOrbitDragging || isOrbitInertial ? 'is-dragging' : ''}`}
            style={{ transform: `rotateX(-11deg) rotateY(${orbitRotation}deg) scale(var(--orbit-scale, 1))` }}
          >
            {projects.map((project, idx) => {
              const angle = idx * 137.508;
              const latitude = 1 - (2 * (idx + 0.5)) / projects.length;
              const depth = 300 * Math.sqrt(1 - latitude * latitude);
              const orbitY = -300 * latitude;
              const isSelected = idx === currentIndex;
              const facingCamera = Math.max(0, Math.cos((angle + orbitRotation) * Math.PI / 180));
              const cardScale = 0.82 + facingCamera * 0.22;
              const transform = `rotateY(${angle}deg) translateY(${orbitY}px) translateZ(${depth}px) scale(${cardScale})`;
              const isInPreview = hasSelectedProject && isSelected;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => handleOrbitCardClick(idx)}
                  className={`project-orbit-card ${isSelected ? 'is-active' : ''} ${flyingProjectId === project.id ? 'is-flying' : ''} ${isInPreview ? 'is-in-preview' : ''}`}
                  style={{
                    transform,
                    opacity: isInPreview ? 0 : 0.2 + facingCamera * 0.8,
                    filter: `brightness(${0.55 + facingCamera * 0.6})`
                  }}
                  title={`View ${project.title}`}
                  aria-label={`View ${project.title}`}
                  aria-pressed={isSelected}
                >
                  <span className="project-orbit-card-title">{project.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {hasSelectedProject && (
      <div className="bg-[#0b0b11]/95 border border-zinc-800/80 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Top Control Bar */}
        <div className="bg-[#0f0f18] px-3.5 sm:px-6 py-2.5 border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-2.5">
          {/* Project Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 ml-auto sm:ml-0">
            <button
              onClick={() => setHasSelectedProject(false)}
              className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#14141e] hover:bg-[#1a1a26] border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer active:scale-95"
              title="Return to the project globe"
            >
              <ChevronLeft className="w-3 h-3" />
              <span className="text-[11px]">Orbit</span>
            </button>

            <button
              onClick={() => handleCopy(current.url)}
              className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-[#14141e] hover:bg-[#1a1a26] border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer active:scale-95"
              title="Copy URL"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400 text-[11px]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-zinc-400" />
                  <span className="text-[11px]">Copy</span>
                </>
              )}
            </button>

            {current.id !== 'quizzy' && (
              <button
                onClick={handleReload}
                className="flex items-center justify-center p-2 min-h-[36px] min-w-[36px] rounded-lg bg-[#14141e] hover:bg-[#1a1a26] border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer active:scale-95"
                title="Reload live screen"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-zinc-400 ${isLoading ? 'animate-spin text-red-400' : ''}`} />
              </button>
            )}

            <a
              href={current.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => gothicAudio.playWarriorLinkSound()}
              className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-red-950/90 hover:bg-red-900 border border-red-800/90 text-white text-xs font-medium tracking-wide shadow-[0_0_12px_rgba(220,38,38,0.35)] transition-all cursor-pointer font-sans active:scale-95 whitespace-nowrap"
              title="Open site in new tab"
            >
              <span className="text-[11px] font-semibold">Launch</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Content Layout: Centered Name & Fixed Proportioned Browser Window */}
        <div className="p-3 sm:p-5 space-y-3">
          {/* Centered Website Name */}
          <div className="flex items-center justify-center gap-2.5 py-0.5">
            <div className="p-1.5 rounded-lg bg-red-950/40 border border-red-900/50 text-red-400 shadow-[0_0_12px_rgba(220,38,38,0.2)] shrink-0">
              {getProjectIcon(current.id, 'w-4 h-4')}
            </div>
            <h2 className="text-lg sm:text-2xl font-bold font-gothic tracking-wider text-zinc-100 text-center uppercase truncate">
              {current.title}
            </h2>
          </div>

          {/* Interactive Browser Window */}
          <div className="rounded-xl overflow-hidden border border-zinc-800/90 bg-[#07070b] shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
            {/* Window Chrome Header Bar */}
            <div className="bg-[#12121c] px-3 sm:px-3.5 py-2 flex items-center justify-between border-b border-zinc-800 gap-2">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2 h-2 rounded-full bg-red-500/80" />
                <span className="w-2 h-2 rounded-full bg-amber-500/80" />
                <span className="w-2 h-2 rounded-full bg-emerald-500/80" />
              </div>

              {/* Clickable Address Bar */}
              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => gothicAudio.playWarriorLinkSound()}
                className="group flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-md bg-[#0a0a0f] border border-zinc-800/90 hover:border-zinc-700 max-w-md w-full mx-1 sm:mx-3 transition-colors cursor-pointer min-w-0"
                title="Click to visit website directly"
              >
                <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                <span className="text-[10px] font-mono text-zinc-300 group-hover:text-white truncate">
                  {current.url}
                </span>
                <ExternalLink className="w-2.5 h-2.5 text-zinc-600 group-hover:text-zinc-300 ml-auto shrink-0 transition-colors" />
              </a>

              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => gothicAudio.playWarriorLinkSound()}
                className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 shrink-0"
                title="Open in new full tab"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Live Screen Frame Viewport */}
            <div className="relative w-full h-[280px] sm:h-[350px] md:h-[390px] bg-[#050508]">
              {current.id === 'quizzy' ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/50 text-amber-400">
                    {getProjectIcon(current.id, 'w-6 h-6')}
                  </div>
                  <p className="max-w-md text-sm text-zinc-300">
                    Quizzy does not allow its site to be embedded here. Open it directly to use the website.
                  </p>
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => gothicAudio.playWarriorLinkSound()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-700/70 text-sm font-semibold text-amber-100 transition-colors"
                  >
                    Open Quizzy
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ) : (
                <>
                  {isLoading && (
                    <div className="absolute inset-0 z-10 bg-[#07070b]/90 backdrop-blur-sm flex flex-col items-center justify-center gap-2.5 text-zinc-400 p-4 text-center">
                      <div className="w-6 h-6 border-2 border-red-900 border-t-red-500 rounded-full animate-spin" />
                      <span className="text-[11px] font-mono tracking-wider text-zinc-300">
                        CONNECTING TO {current.title.toUpperCase()}...
                      </span>
                    </div>
                  )}

                  <iframe
                    key={`${current.id}-${iframeKey}`}
                    src={current.url}
                    title={current.title}
                    className="w-full h-full border-0 bg-[#050508]"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-presentation"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    loading="eager"
                    onLoad={() => setIsLoading(false)}
                  />
                </>
              )}
            </div>
          </div>

          {/* Navigation Bar */}
          <div className="pt-1 flex items-center justify-between">
            <div className="text-[11px] font-mono text-zinc-500">
              {currentIndex + 1} of {projects.length} Systems
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handlePrev}
                className="flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg bg-[#14141e] hover:bg-[#1a1a26] border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer active:scale-95"
                title="Previous Platform"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="text-[11px]">Prev</span>
              </button>

              <div className="flex items-center gap-1 px-1">
                {projects.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelect(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === currentIndex ? 'bg-red-500 w-4 sm:w-5' : 'bg-zinc-700 hover:bg-zinc-500 w-1.5'
                    }`}
                    title={`View System 0${i + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={handleNext}
                className="flex items-center gap-1 px-3 py-1.5 min-h-[38px] rounded-lg bg-[#14141e] hover:bg-[#1a1a26] border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white transition-colors cursor-pointer active:scale-95"
                title="Next Platform"
              >
                <span className="text-[11px]">Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
      )}
    </section>
  );
};
