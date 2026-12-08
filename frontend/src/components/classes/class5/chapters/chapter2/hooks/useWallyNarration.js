
import { useEffect, useState } from "react";

const wallyMessages = [
  {
    id: "introduction",
    message: "Hello explorer! Ready to follow my journey?",
    mood: "happy",
  },
  {
    id: "facts",
    message: "Did you know? I travel 1,465 km before meeting the sea!",
    mood: "excited",
  },
  {
    id: "river-growth",
    message: "Watch how little streams join me and make me stronger!",
    mood: "happy",
  },
  {
    id: "river-scene",
    message: "Come on! Explore my mountains, streams and river!",
    mood: "excited",
  },
  {
    id: "river-map",
    message: "Can you discover all five states along my journey?",
    mood: "happy",
  },
  {
    id: "river-quiz",
    message: "Time for a little challenge! Let's test what you learned!",
    mood: "excited",
  },
];

export default function useWallyNarration() {
  const [activeMessage, setActiveMessage] = useState(wallyMessages[0]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              b.intersectionRatio - a.intersectionRatio
          );

        if (!visibleSections.length) return;

        const currentId = visibleSections[0].target.dataset.wallySection;
        const message = wallyMessages.find(
          (item) => item.id === currentId
        );

        if (message) setActiveMessage(message);
      },
      {
        threshold: [0.2, 0.4, 0.6],
        rootMargin: "-15% 0px -35% 0px",
      }
    );

    const sections = document.querySelectorAll("[data-wally-section]");

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return activeMessage;
}
