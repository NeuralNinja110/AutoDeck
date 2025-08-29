import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const initializeAnimations = () => {
  // Animate hero section
  gsap.from(".hero-section", {
    duration: 1,
    y: 30,
    opacity: 0,
    ease: "power2.out"
  });

  // Animate form cards with stagger
  gsap.from(".form-card", {
    duration: 0.8,
    y: 20,
    opacity: 0,
    stagger: 0.1,
    ease: "power2.out",
    delay: 0.3
  });

  // Animate features on scroll
  gsap.from(".feature-card", {
    duration: 0.6,
    y: 30,
    opacity: 0,
    stagger: 0.1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".feature-card",
      start: "top 80%"
    }
  });
};

export const animateButton = (element: HTMLElement) => {
  gsap.to(element, {
    scale: 1.05,
    duration: 0.2,
    ease: "power2.out"
  });
};

export const animateButtonReset = (element: HTMLElement) => {
  gsap.to(element, {
    scale: 1,
    duration: 0.2,
    ease: "power2.out"
  });
};

export const animateProgress = (element: HTMLElement, width: number) => {
  gsap.to(element, {
    width: `${width}%`,
    duration: 0.3,
    ease: "power2.out"
  });
};

export const animateSlideIn = (element: HTMLElement) => {
  gsap.from(element, {
    x: 50,
    opacity: 0,
    duration: 0.5,
    ease: "power2.out"
  });
};

export const animateModalOpen = (element: HTMLElement) => {
  gsap.from(element, {
    scale: 0.9,
    opacity: 0,
    duration: 0.3,
    ease: "power2.out"
  });
};
