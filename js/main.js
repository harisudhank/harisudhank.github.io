const hero = document.querySelector(".hero");
const video = document.querySelector(".hero__video");
const revealItems = [...document.querySelectorAll(".hero .reveal")];
const siteHeader = document.querySelector(".site-header");
const skillsSection = document.querySelector(".skills");
const projectsSection = document.querySelector(".projects");
const educationSection = document.querySelector(".education");
const copyrightYear = document.querySelector("#copyright-year");

if (copyrightYear) {
  copyrightYear.textContent = String(new Date().getFullYear());
}

const scrollRevealTargets = document.querySelectorAll(
  ".skills__eyebrow, .skills__title, .skills__group, " +
  ".projects__eyebrow, .projects__title, .project-card, " +
  ".education__title, .education__entry, .contact__panel",
);

if (
  scrollRevealTargets.length > 0 &&
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const scrollRevealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-in-view", entry.isIntersecting);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
  );

  const revealGroupIndexes = new Map();

  scrollRevealTargets.forEach((target) => {
    const group = target.closest(".skills__groups, .projects__grid") ?? target.parentElement;
    const index = revealGroupIndexes.get(group) ?? 0;
    revealGroupIndexes.set(group, index + 1);
    target.classList.add("scroll-reveal");
    target.style.setProperty("--scroll-reveal-delay", `${index * 70}ms`);
    scrollRevealObserver.observe(target);
  });
}

if (siteHeader && skillsSection && projectsSection && educationSection) {
  const updateHeaderTheme = () => {
    const headerBottom = siteHeader.getBoundingClientRect().bottom;
    const activeSection = [skillsSection, projectsSection, educationSection].find((section) => {
      const bounds = section.getBoundingClientRect();
      return bounds.top <= headerBottom && bounds.bottom > headerBottom;
    });

    siteHeader.classList.toggle(
      "on-skills",
      activeSection === skillsSection || activeSection === educationSection,
    );
  };

  window.addEventListener("scroll", updateHeaderTheme, { passive: true });
  window.addEventListener("resize", updateHeaderTheme);
  updateHeaderTheme();
}

if (hero && video && revealItems.length > 0) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobileLayout = window.matchMedia("(max-width: 640px)");
  const heroDescription = hero.querySelector(".hero__description-text");
  const descriptionMessages = [
    "Passionate Full Stack Developer crafting high-performance web applications with modern technologies. Bridging the gap between design and functionality.",
    "Designing responsive web applications that pair thoughtful interfaces with modern technologies, reliable performance, and scalable architecture.",
    "Building digital products from intuitive frontend experiences to dependable backend systems, with a focus on speed, usability, and scale.",
  ];
  let descriptionIndex = 0;
  let descriptionRotationStarted = false;

  const startDescriptionRotation = () => {
    if (reducedMotion || !heroDescription || descriptionRotationStarted) {
      return;
    }

    descriptionRotationStarted = true;
    window.setInterval(() => {
      if (document.hidden) {
        return;
      }

      heroDescription.classList.add("is-changing");
      window.setTimeout(() => {
        descriptionIndex = (descriptionIndex + 1) % descriptionMessages.length;
        heroDescription.textContent = descriptionMessages[descriptionIndex];
        heroDescription.classList.remove("is-changing");
      }, 350);
    }, 4500);
  };

  const showAllContent = () => {
    hero.classList.remove("is-syncing");
    revealItems.forEach((item) => item.classList.add("is-visible"));
    startDescriptionRotation();
  };

  const revealMobileContent = () => {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    startDescriptionRotation();
  };

  if (reducedMotion) {
    video.pause();
    showAllContent();
  } else if (mobileLayout.matches) {
    const revealBeforeVideoEnds = () => {
      if (Number.isFinite(video.duration) && video.duration - video.currentTime <= 9) {
        revealMobileContent();
        video.removeEventListener("timeupdate", revealBeforeVideoEnds);
      }
    };

    video.src = video.dataset.mobileSrc;
    video.loop = false;
    video.addEventListener("timeupdate", revealBeforeVideoEnds);
    video.addEventListener("ended", revealMobileContent, { once: true });
    video.addEventListener("error", revealMobileContent, { once: true });
    video.load();
    video.play().catch((error) => {
      console.warn("Unable to autoplay the mobile hero video.", error);
      revealMobileContent();
    });
  } else {
    video.src = video.dataset.desktopSrc;

    const revealWithPlayback = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }

      const progress = video.currentTime / video.duration;

      revealItems.forEach((item) => {
        const revealBeforeEnd = Number(item.dataset.revealBeforeEnd);
        const shouldReveal = Number.isFinite(revealBeforeEnd)
          ? video.duration - video.currentTime <= revealBeforeEnd
          : progress >= Number(item.dataset.revealAt);
        item.classList.toggle("is-visible", shouldReveal);
      });

      if (heroDescription && heroDescription.parentElement.classList.contains("is-visible")) {
        startDescriptionRotation();
      }
    };

    const handleLoadedMetadata = () => {
      revealWithPlayback();
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("timeupdate", revealWithPlayback);
    video.addEventListener("seeked", revealWithPlayback);
    video.addEventListener("ended", showAllContent);
    video.addEventListener("error", showAllContent);

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      handleLoadedMetadata();
    }

    video.load();
  }
}

const audioIntroButton = document.querySelector(".audio-intro__toggle");
const audioIntroOverlay = document.querySelector(".audio-intro__overlay");
const audioIntroSubtitle = document.querySelector(".audio-intro__subtitle");

if (audioIntroButton && audioIntroOverlay && audioIntroSubtitle) {
  const introductionSegments = [
    "Welcome to my portfolio. My name is Harisudhan.",
    "I am currently pursuing a Bachelor of Science in Computer Science.",
    "I have prepared myself for a career in the IT industry, and I am always eager to learn new things.",
    "I would be honored to contribute meaningfully to your company's growth and become a valuable member of your team.",
    "If you feel I may be a good fit for your team, please contact me at kumarseethari01@gmail.com or call me at 9629129936.",
    "Thank you for your time and consideration.",
  ];
  let isPlaying = false;
  let isOverlayOpen = false;

  const updateAudioIntroButton = () => {
    audioIntroButton.classList.toggle("is-open", isOverlayOpen);
    audioIntroButton.setAttribute("aria-expanded", String(isOverlayOpen));
    audioIntroButton.setAttribute(
      "aria-label",
      isPlaying
        ? "Stop voice introduction"
        : isOverlayOpen
          ? "Close voice introduction"
          : "Play portfolio introduction",
    );
  };

  const setAudioIntroOverlayOpen = (isOpen) => {
    isOverlayOpen = isOpen;
    audioIntroOverlay.hidden = !isOpen;
    audioIntroOverlay.setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("audio-intro-open", isOpen);
    updateAudioIntroButton();
  };

  const closeAudioIntroduction = () => {
    isPlaying = false;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setAudioIntroOverlayOpen(false);
    audioIntroSubtitle.textContent = "";
  };

  const showSpeechError = (message, error) => {
    console.error("Unable to play the portfolio voice introduction.", error);
    isPlaying = false;
    window.speechSynthesis.cancel();
    setAudioIntroOverlayOpen(true);
    audioIntroSubtitle.textContent = message;
  };

  const speakIntroductionSegment = (index) => {
    if (!isPlaying) {
      return;
    }

    if (index >= introductionSegments.length) {
      closeAudioIntroduction();
      return;
    }

    const text = introductionSegments[index];
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((candidate) => candidate.lang.toLowerCase() === "en-in") ??
      voices.find((candidate) => candidate.lang.toLowerCase().startsWith("en-"));

    utterance.lang = "en-IN";
    utterance.rate = 0.95;
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      if (isPlaying) {
        audioIntroSubtitle.textContent = text;
      }
    };
    utterance.onend = () => speakIntroductionSegment(index + 1);
    utterance.onerror = (event) => {
      if (!isPlaying || event.error === "canceled" || event.error === "interrupted") {
        return;
      }
      showSpeechError(
        "Sorry, voice playback could not be completed. Please close this message and try again.",
        event.error,
      );
    };

    window.speechSynthesis.speak(utterance);
  };

  const startAudioIntroduction = () => {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setAudioIntroOverlayOpen(true);
      audioIntroSubtitle.textContent = "Voice playback is not supported in this browser.";
      return;
    }

    window.speechSynthesis.cancel();
    isPlaying = true;
    setAudioIntroOverlayOpen(true);
    speakIntroductionSegment(0);
  };

  audioIntroButton.addEventListener("click", () => {
    if (isOverlayOpen) {
      closeAudioIntroduction();
    } else {
      startAudioIntroduction();
    }
  });

  audioIntroOverlay.addEventListener("click", (event) => {
    if (event.target === audioIntroOverlay) {
      closeAudioIntroduction();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOverlayOpen) {
      closeAudioIntroduction();
    }
  });
}
