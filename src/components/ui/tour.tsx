
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";

export type TourStep = {
  selector: string;
  title: string;
  content: string;
  placement?: "top" | "bottom" | "left" | "right" | "center";
};

interface TourProps {
  steps: TourStep[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onStepChange?: (stepIndex: number) => void;
}

const POPOVER_WIDTH = 320; // Corresponds to w-80
const POPOVER_OFFSET = 16;

export function Tour({ steps, isOpen, onOpenChange, onStepChange }: TourProps) {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [popoverPosition, setPopoverPosition] = React.useState({ top: 0, left: 0, transform: 'none' });


  const activeStep = steps[currentStep];

  React.useEffect(() => {
    document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));

    if (isOpen && activeStep) {
      onStepChange?.(currentStep);
      const element = document.querySelector(activeStep.selector);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
        element.classList.add("tour-highlight");
      }
    } else {
       onStepChange?.(-1); 
    }

    return () => {
      if (activeStep?.selector) {
        document.querySelector(activeStep.selector)?.classList.remove("tour-highlight");
      }
    };
  }, [isOpen, currentStep, activeStep, onStepChange]);

  const getPositionForPlacement = React.useCallback((placement: TourStep["placement"], rect: DOMRect | null) => {
    if (placement === 'center' || !rect) {
         return {
            top: window.innerHeight / 2, 
            left: window.innerWidth / 2, 
            transform: 'translate(-50%, -50%)'
        };
    }
    
    switch (placement) {
        case 'top':
            return { top: rect.top - POPOVER_OFFSET, left: rect.left + rect.width / 2, transform: 'translate(-50%, -100%)' };
        case 'right':
            return { top: rect.top + rect.height / 2, left: rect.right + POPOVER_OFFSET, transform: 'translateY(-50%)' };
        case 'left':
            return { top: rect.top + rect.height / 2, left: rect.left - POPOVER_OFFSET, transform: 'translate(-100%, -50%)' };
        case 'bottom':
        default:
             return { top: rect.bottom + POPOVER_OFFSET, left: rect.left + rect.width / 2, transform: 'translateX(-50%)' };
    }
  }, []);

  React.useEffect(() => {
    if (!isOpen || !activeStep) return;

    const calculatePosition = () => {
      const element = activeStep.selector ? document.querySelector(activeStep.selector) : null;
      const rect = element?.getBoundingClientRect() ?? null;
      let preferredPlacement = activeStep.placement || (rect ? 'bottom' : 'center');
      
      if (!rect) {
          setPopoverPosition(getPositionForPlacement('center', null));
          return;
      }

      const placements: Array<TourStep['placement']> = [preferredPlacement, 'bottom', 'top', 'right', 'left'];
      
      for (const placement of placements) {
          const pos = getPositionForPlacement(placement, rect);
          const popoverHeight = 200; // Approximate height
          // Check if the popover is within the viewport
          if (pos.left > 0 && pos.top > 0 && (pos.left + POPOVER_WIDTH) < window.innerWidth && (pos.top + popoverHeight) < window.innerHeight) {
              setPopoverPosition(pos);
              return;
          }
      }
      setPopoverPosition(getPositionForPlacement('center', rect));
    }

    // Delay calculation to allow for layout shifts
    const timeoutId = setTimeout(calculatePosition, 100);
    
    window.addEventListener('resize', calculatePosition);
    return () => {
        clearTimeout(timeoutId);
        window.removeEventListener('resize', calculatePosition);
    }

  }, [isOpen, activeStep, getPositionForPlacement]);
  
  React.useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `
      .tour-highlight {
        outline: 4px solid hsl(var(--primary));
        box-shadow: 0 0 12px hsl(var(--primary));
        border-radius: 8px;
        position: relative;
        z-index: 10000;
        transition: outline 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);


  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
    onOpenChange(false);
    setCurrentStep(0);
  };

  useHotkeys('arrowright', handleNext, { enableOnFormTags: true, enabled: isOpen });
  useHotkeys('arrowleft', handlePrev, { enableOnFormTags: true, enabled: isOpen });
  useHotkeys('esc', handleClose, { enableOnFormTags: true, enabled: isOpen });


  if (!isOpen || !activeStep) return null;
  

  return (
    <>
      <div className="fixed inset-0 z-[9998] bg-black/60 animate-in fade-in-0" onClick={handleClose}></div>
      <div
          className="fixed z-[10001] w-80 rounded-lg border bg-background p-4 text-popover-foreground shadow-lg animate-in fade-in-0 zoom-in-95"
          style={{
              top: `${popoverPosition.top}px`,
              left: `${popoverPosition.left}px`,
              transform: popoverPosition.transform,
          }}
      >
          <div className="flex flex-col space-y-1.5 text-left mb-4">
              <h3 className="text-lg font-semibold leading-none tracking-tight">{activeStep.title}</h3>
              <p className="text-sm text-muted-foreground">{activeStep.content}</p>
          </div>

          <div className="mt-4 flex flex-row justify-between w-full">
              <div>
                  <span className="text-sm text-muted-foreground">
                      {currentStep + 1} / {steps.length}
                  </span>
              </div>
              <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={handlePrev} disabled={currentStep === 0}>
                      <ArrowLeft className="mr-2 h-4 w-4"/> Anterior
                  </Button>
                  <Button size="sm" onClick={handleNext}>
                      {currentStep === steps.length - 1 ? "Finalizar" : "Siguiente"}
                      <ArrowRight className="ml-2 h-4 w-4"/>
                  </Button>
              </div>
          </div>
          <button onClick={handleClose} className="absolute top-2 right-2 p-1 rounded-full hover:bg-muted">
              <X className="h-4 w-4"/>
          </button>
      </div>
    </>
  );
}
