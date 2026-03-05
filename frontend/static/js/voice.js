/**
 * voice.js - Production-Ready Speech Recognition and Synthesis
 * 
 * Features:
 * - webkitSpeechRecognition with fallback to SpeechRecognition
 * - Continuous streaming of interim results to textarea
 * - Auto-send on final speech result
 * - MutationObserver-based assistant message detection and speech synthesis
 * - Error handling for not-allowed, no-speech, network errors
 * - Focus/blur handling to pause/resume listening
 * - Browser compatibility checks and graceful degradation
 */

(function() {
  'use strict';

  // ============= COMPATIBILITY CHECKS =============
  const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
  const SpeechSynthesisUtterance = window.SpeechSynthesisUtterance;

  if (!SpeechRecognition) {
    console.warn('Speech Recognition API not supported in this browser');
    const micBtn = document.getElementById('mic-btn');
    if (micBtn) micBtn.disabled = true;
    return;
  }

  // ============= DOM ELEMENT REFERENCES =============
  const micBtn = document.getElementById('mic-btn');
  const promptInput = document.getElementById('prompt-input');
  const sendBtn = document.getElementById('send-btn');
  const messagesContainer = document.getElementById('messages');

  // ============= STATE MANAGEMENT =============
  let recognition = null;
  let isListening = false;
  let wasListeningBeforeFocus = false;
  // Flag used to determine if next assistant message should be spoken
  let shouldSpeakNext = false;

  // ============= SPEECH RECOGNITION SETUP =============
  function initRecognition() {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isListening = true;
      if (micBtn) micBtn.classList.add('recording');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Stream interim results to textarea live
      if (interimTranscript || finalTranscript) {
        promptInput.value = (interimTranscript || finalTranscript).trim();
        promptInput.dispatchEvent(new Event('input', { bubbles: true }));
      }

      // On final result: set value, trigger input event, auto-send
      if (finalTranscript) {
        promptInput.value = finalTranscript.trim();
        promptInput.dispatchEvent(new Event('input', { bubbles: true }));

        // mark this as voice input so we speak the reply
        shouldSpeakNext = true;

        // Trigger send button click after short delay to allow UI update
        setTimeout(() => {
          if (sendBtn) sendBtn.click();
        }, 100);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech Recognition Error:', event.error);

      switch (event.error) {
        case 'not-allowed':
          alert('Please allow microphone access in your browser settings');
          stopListening();
          break;

        case 'no-speech':
          // Silently restart recognition
          console.debug('No speech detected, restarting recognition...');
          recognition.stop();
          setTimeout(() => {
            if (isListening) {
              recognition.start();
            }
          }, 1000);
          break;

        case 'network':
          alert('Network error with speech recognition');
          stopListening();
          break;

        default:
          console.error('Speech Recognition error:', event.error);
      }
    };

    recognition.onend = () => {
      isListening = false;
      if (micBtn) micBtn.classList.remove('recording');
    };
  }

  // ============= MICROPHONE CONTROL FUNCTIONS =============
  function startListening() {
    if (!recognition) initRecognition();

    if (!isListening) {
      // Cancel any ongoing speech synthesis when starting to listen
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }

      isListening = true;
      if (micBtn) micBtn.classList.add('recording');

      try {
        recognition.start();
      } catch (e) {
        console.error('Failed to start recognition:', e);
      }
    }
  }

  function stopListening() {
    if (isListening && recognition) {
      isListening = false;
      if (micBtn) micBtn.classList.remove('recording');

      try {
        recognition.stop();
      } catch (e) {
        console.error('Failed to stop recognition:', e);
      }
    }
  }

  function toggleListening() {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }

  // ============= MICROPHONE BUTTON CLICK HANDLER =============
  if (micBtn) {
    micBtn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleListening();
    });
  }

  // intercept manual sends to reset voice flag
  if (sendBtn) {
    sendBtn.addEventListener('click', (e) => {
      if (e.isTrusted) {
        // actual user click - future assistant responses should not be spoken
        shouldSpeakNext = false;
      }
    });
  }

  // ============= SPEECH SYNTHESIS (SPEAK BACK) =============
  // cache voices array to avoid repeated calls that are slow or empty
  let cachedVoices = [];

  function updateCachedVoices() {
    if (window.speechSynthesis) {
      cachedVoices = window.speechSynthesis.getVoices();
    }
  }

  // populate immediately
  updateCachedVoices();
  // also listen for changes once
  if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => {
      updateCachedVoices();
    };
  }

  function getEnglishVoice() {
    if (!cachedVoices || cachedVoices.length === 0) return null;

    // Priority 1: Google US English
    let voice = cachedVoices.find(v => v.name.includes('Google US English'));

    // Priority 2: Any en-US voice
    if (!voice) {
      voice = cachedVoices.find(v => v.lang.startsWith('en-US'));
    }

    // Priority 3: Any English voice
    if (!voice) {
      voice = cachedVoices.find(v => v.lang.startsWith('en-'));
    }

    return voice || null;
  }

  function speakMessage(text) {
    if (!window.speechSynthesis) {
      console.warn('Speech Synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Create utterance
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.15; // slightly faster for snappier feel
    utterance.pitch = 1;

    // Get and set voice from cached voices
    const selectedVoice = getEnglishVoice();
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    // always cancel any queue before speaking
    window.speechSynthesis.cancel();

    // Speak the message immediately (or next frame if inside DOM mutation)
    try {
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error('Failed to speak message:', e);
    }
  }

  // ============= MUTATION OBSERVER FOR NEW ASSISTANT MESSAGES =============
  function setupMessageObserver() {
    if (!messagesContainer) {
      console.warn('Messages container not found');
      return;
    }

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        // Watch for new child nodes being added
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          mutation.addedNodes.forEach((node) => {
            // Check if node is a DOM element with assistant message class
            if (node.nodeType === Node.ELEMENT_NODE &&
                node.classList &&
                node.classList.contains('message') &&
                node.classList.contains('assistant')) {

              // Extract text content from the new message
              const messageText = node.textContent.trim();

              // Skip typing indicators (contains .typing-dot children or is just "..." or empty)
              const hasTypingDots = node.querySelector('.typing-dot') !== null;
              const isTypingIndicator = messageText === '...' || messageText === '';

              if (messageText && !hasTypingDots && !isTypingIndicator && shouldSpeakNext) {
                // Speak the assistant's response (only real content, not typing state)
                requestAnimationFrame(() => {
                  speakMessage(messageText);
                });
                // reset flag after speaking once
                shouldSpeakNext = false;
              }
            }
          });
        }
      });
    });

    // Start observing the messages container for new child nodes
    observer.observe(messagesContainer, {
      childList: true,
      subtree: true
    });

    console.debug('Message observer initialized');
  }

  // ============= FOCUS/BLUR HANDLING =============
  window.addEventListener('focus', () => {
    // Restart listening if it was active before blur
    if (wasListeningBeforeFocus) {
      console.debug('Window focused, resuming listening');
      startListening();
    }
  });

  window.addEventListener('blur', () => {
    // Remember listening state before blur and stop
    wasListeningBeforeFocus = isListening;
    if (isListening) {
      console.debug('Window blurred, pausing listening');
      stopListening();
    }
  });

  // ============= INITIALIZATION =============
  function initialize() {
    console.debug('Initializing voice.js');
    initRecognition();
    setupMessageObserver();
  }

  // Initialize when DOM is ready or immediately if already loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

  // Expose for debugging/testing
  window.__voice = {
    startListening,
    stopListening,
    toggleListening,
    speakMessage,
    isListening: () => isListening,
  };
})();