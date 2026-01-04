// ==========================================
// SECTION 1: IMPORTS & CONFIG
// ==========================================
import { useState, useEffect, useRef } from 'react';
import { PROGRAMS, CONSUMABLES } from '../data/Registry';

// INITIAL CONFIG
const START_TIME = 9 * 60; // 9:00 AM
const END_TIME = 17 * 60;  // 5:00 PM


  // ==========================================
  // SECTION 2: STATE DEFINITIONS
  // ==========================================
export const useGameLoop = () => {
  // --- STATE ---
  const [gameState, setGameState] = useState({
    status: 'IDLE', // IDLE, ACTIVE, REPORT, FIRED
    logs: ["> SYSTEM READY..."],
    
    // Resources
    surplus: 50000, // God Mode for testing
    totalProcessed: 0,
    clearanceLevel: 1,

    // Library
    ownedItems: [], 
    
    // Hourly Quota
    targetKPI: 1000,
    currentHourProgress: 0,
    quotaMet: false,
    strikes: 0,
    consecutiveWins: 0,
    
    // Hardware & Cliff
    buttonIntegrity: 100,
    jobSecurity: 100,
    baseManualPower: 50,
    
    // Time
    gameTime: START_TIME,
    
    // The Kernel (RAM)
    ramSlots: [null, null, null], 

    // KEYGEN Installation 
    authRequest: null, // The code they need to type
    pendingProgram: null, // The program waiting to install
    pendingSlot: null, // The slot waiting for it
  });

  // ==========================================
  // SECTION 3: REFS (MEMORY)
  // ==========================================
  // Variables that don't trigger re-renders (timers).
  const lastManualClick = useRef(0);
  const slotTimers = useRef([0, 0, 0]); 

  // ==========================================
  // SECTION 4: HELPER FUNCTIONS
  // ==========================================
  // Small utilities like addLog() or generateAuthCode().
  const addLog = (msg) => {
    setGameState(prev => ({
      ...prev,
      logs: ["> " + msg, ...prev.logs.slice(0, 3)]
    }));
  };

  const generateAuthCode = () => {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      let code = "";
      for(let i=0; i<4; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
      return code;
  };

  // ==========================================
  // SECTION 5: ACTION HANDLERS (THE API)
  // ==========================================
  // Functions the UI calls directly.
  
  const manualClick = () => {
    if (gameState.status === 'IDLE') {
        setGameState(prev => ({ ...prev, status: 'ACTIVE' }));
        lastManualClick.current = Date.now();
        addLog("SHIFT STARTED.");
        return;
    }
    if (gameState.status !== 'ACTIVE') return;
    if (gameState.buttonIntegrity <= 0) {
        addLog("ERROR: MOUSE BROKEN");
        return;
    }    

    setGameState(prev => {
        const gain = prev.baseManualPower;
        let newProgress = prev.currentHourProgress;
        let newTotal = prev.totalProcessed;
        
        if (!prev.quotaMet) {
            newProgress += gain;
            newTotal += gain;
        }    

        return {
            ...prev,
            currentHourProgress: newProgress,
            totalProcessed: newTotal,
            buttonIntegrity: Math.max(0, prev.buttonIntegrity - 0.5),
            jobSecurity: Math.min(100, prev.jobSecurity + 2)
        };
    });
    
    lastManualClick.current = Date.now();
  };

  // --- PROGRAM INSTALLER (Triggers Auth) ---
  const installProgram = (programId, slotIndex) => {
      const program = Object.values(PROGRAMS).find(p => p.id === programId);
      if (!program) return;

      // 1. Check Blocked
      if (gameState.ramSlots[slotIndex] && gameState.ramSlots[slotIndex].type === 'BLOCKED') {
          addLog("ERROR: SLOT LOCKED BY HQ");
          return;
      }

      // 2. CHECK AUTH (EXE FILES: STEALTH or MAINT)
      // Check if it is an EXE (Requires Auth) or has specific stats
if (program.subtype === 'EXE' || (program.stats && (program.stats.stealth || program.stats.activeRepair))) {
          const code = generateAuthCode();
          setGameState(prev => ({
              ...prev,
              authRequest: code,
              pendingProgram: program,
              pendingSlot: slotIndex,
              logs: [`> AUTH REQ: TYPE '${code}'`, ...prev.logs]
          }));
          return; // STOP HERE. Wait for user to type code in CLI.
      }

      // 3. NORMAL INSTALL (BAT FILES)
      setGameState(prev => {
          const newRam = [...prev.ramSlots];
          newRam[slotIndex] = program;
          return {
              ...prev,
              ramSlots: newRam,
              logs: [`> INSTALLED: ${program.name}`, ...prev.logs]
          };
      });
  };

  // Helper to eject
  const uninstallProgram = (slotIndex) => {
      setGameState(prev => {
          if (!prev.ramSlots[slotIndex]) return prev; // Safety check
          const newRam = [...prev.ramSlots];
          const name = newRam[slotIndex].name;
          newRam[slotIndex] = null;
          return { ...prev, ramSlots: newRam, logs: [`> EJECTED: ${name}`, ...prev.logs] };
      });
  };
 
  // --- COMMAND LINE LOGIC ---
  const runCommand = (input) => {
    const rawInput = input.trim();
    const upperCmd = rawInput.toUpperCase();
    const lowerCmd = rawInput.toLowerCase();
    
    // --- A. AUTH CHECK (Case Sensitive / Upper) ---
    // This completes the install started in installProgram
    if (gameState.authRequest && upperCmd === gameState.authRequest) {
        setGameState(prev => {
            const newRam = [...prev.ramSlots];
            newRam[prev.pendingSlot] = prev.pendingProgram;
            return {
                ...prev,
                ramSlots: newRam,
                authRequest: null,
                pendingProgram: null,
                pendingSlot: null,
                logs: [`> AUTH ACCEPTED. INSTALLED.`, ...prev.logs]
            };
        });
        return;
    }
    
    // --- B. STANDARD COMMANDS ---
    
    if (lowerCmd === 'clear') {
        setGameState(prev => ({ ...prev, logs: ["> TERMINAL CLEARED."] }));
        return;
    }

    // CHECK CONSUMABLES
    const consumable = Object.values(CONSUMABLES).find(c => c.command === lowerCmd);
    if (consumable) {
        setGameState(prev => {
            if (prev.surplus < consumable.cost) {
                return { ...prev, logs: [`> ERROR: NEED ${consumable.cost} PTS`, ...prev.logs] };
            }
            let newIntegrity = prev.buttonIntegrity;
            if (consumable.effect === 'HEAL_MOUSE') {
                newIntegrity = Math.min(100, prev.buttonIntegrity + consumable.value);
            }
            return {
                ...prev,
                surplus: prev.surplus - consumable.cost,
                buttonIntegrity: newIntegrity,
                logs: [`> EXECUTED: ${consumable.name}`, ...prev.logs]
            };
        });
        return;
    }

    // BUY SOFTWARE LICENSE
    const program = Object.values(PROGRAMS).find(p => p.command === lowerCmd);
    if (program) {
        setGameState(prev => {
            if (prev.surplus < program.cost) {
                return { ...prev, logs: [`> ERROR: NEED ${program.cost} SURPLUS`, ...prev.logs] };
            }
            if (prev.ownedItems.includes(program.id)) {
                return { ...prev, logs: [`> ERROR: ALREADY OWNED`, ...prev.logs] };
            }
            return {
                ...prev,
                surplus: prev.surplus - program.cost,
                ownedItems: [...prev.ownedItems, program.id],
                logs: [`> LICENSE ACQUIRED: ${program.name}`, ...prev.logs]
            };
        });
        return;
    }

    // EJECT COMMAND
    if (lowerCmd.startsWith('eject ')) {
        const slotIndex = parseInt(lowerCmd.split(' ')[1]);
        if (!isNaN(slotIndex) && slotIndex >= 0 && slotIndex <= 2) {
             uninstallProgram(slotIndex);
        } else {
             addLog("ERROR: INVALID SLOT");
        }
        return;
    }

    setGameState(prev => ({ ...prev, logs: [`> ERR: UNKNOWN '${rawInput}'`, ...prev.logs] }));
  };

  // ==========================================
  // SECTION 6: THE GAME ENGINE (THE TICKER)
  // ==========================================
  // The useEffect loop that runs every 100ms.
  // - Time Updates
  // - Passive Income Logic
  // - Cliff's AI Logic
  // - Win/Loss Condition Checks
  useEffect(() => {
    if (gameState.status !== 'ACTIVE') return;

    const interval = setInterval(() => {
      setGameState(prev => {
        // --- 1. SETUP ---
        const nextTime = prev.gameTime + 0.4;
        let nextStatus = prev.status;
        let nextSecurity = prev.jobSecurity;
        
        // --- 2. CLIFF LOGIC ---
        const timeSinceClick = Date.now() - lastManualClick.current;
        let activeJiggler = prev.ramSlots.some(s => s && s.stats && s.stats.stealth);
        let securityDropped = false;

        if (activeJiggler) {
             nextSecurity = Math.min(100, nextSecurity + 0.1);
        } else {
            // Idle Decay
            if (timeSinceClick > 3000) {
                const dropAmount = 0.5;
                nextSecurity -= dropAmount;
                securityDropped = true; 
            }
        }
        
        if (nextSecurity <= 0) nextStatus = 'FIRED';

        // --- 3. PULSE POWER ---
        let burstGain = 0;
        const now = Date.now();

        prev.ramSlots.forEach((slot, index) => {
            if (slot && slot.stats && slot.stats.burst) {
                const lastFired = slotTimers.current[index] || 0;
                // Fire if security dropped
                if (securityDropped && (now - lastFired > 1000)) {
                    burstGain += slot.stats.burst;
                    slotTimers.current[index] = now;
                    lastManualClick.current = now; // Reset Cliff
                }
            }
        });

        // --- 4. APPLY GAIN ---
        let nextProgress = prev.currentHourProgress;
        let nextTotal = prev.totalProcessed;
        let nextMet = prev.quotaMet;

        if (!nextMet) nextProgress += burstGain;
        nextTotal += burstGain;

        // --- 5. QUOTA CHECKS ---
        const currentHour = Math.floor(prev.gameTime / 60);
        const nextHourCalc = Math.floor(nextTime / 60);
        let nextKPI = prev.targetKPI;
        let nextStrikes = prev.strikes;
        let nextLogs = prev.logs;

        if (nextHourCalc > currentHour) {
            if (prev.quotaMet) {
                nextKPI = Math.ceil(prev.targetKPI * 1.2); 
            } else {
                nextStrikes += 1;
                if (nextStrikes >= 3) nextStatus = 'FIRED';
            }
            nextProgress = 0;
            nextMet = false;
        }
        
        if (nextProgress >= nextKPI) nextMet = true;

        // Random Events
        if (Math.random() < 0.005) {
             const msgs = ["EMAIL: Who took my yogurt?", "CLIFF: Watching you.", "IT: Reboot imminent."];
             const msg = msgs[Math.floor(Math.random() * msgs.length)];
             nextLogs = [`> ${msg}`, ...prev.logs].slice(0, 5);
        }

        return {
            ...prev,
            gameTime: nextTime,
            status: nextStatus,
            targetKPI: nextKPI,
            strikes: nextStrikes,
            jobSecurity: Math.max(0, nextSecurity),
            currentHourProgress: nextProgress,
            totalProcessed: nextTotal,
            quotaMet: nextMet,
            logs: nextLogs
        };
      });
    }, 100);

    return () => clearInterval(interval);
  }, [gameState.status]);

  // ==========================================
  // SECTION 7: EXPORTS
  // ==========================================
  const getCliffFace = () => {
    if (gameState.jobSecurity <= 0) return "☠️";
    if (gameState.strikes >= 3) return "☠️"; 
    
    const hasJiggler = gameState.ramSlots.some(s => s && s.type === 'STEALTH');
    if (hasJiggler && gameState.jobSecurity > 50) return "😑"; 

    if (gameState.jobSecurity < 30) return "😡";
    if (gameState.jobSecurity < 50) return "🤨";
    if (gameState.jobSecurity < 80) return "😐";
    return "😏"; 
  };

  const hasJigglerUI = gameState.ramSlots.some(s => s && s.stats && s.stats.stealth);

  return {
    gameState: {
        ...gameState,
        hasJiggler: hasJigglerUI,
        cliffFace: getCliffFace(),
        ramSlots: gameState.ramSlots 
    },
    actions: {
        manualClick,
        addLog,
        runCommand,
        installProgram,
        uninstallProgram 
    }
  };
};