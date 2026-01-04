import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar, Dimensions, ScrollView } from 'react-native';
import { useGameLoop } from '../../src/hooks/useGameLoop';
import Kernel from '../../src/components/Kernel'; // Make sure this path matches your folder

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function App() {
  const { gameState, actions } = useGameLoop();
  
  // VIEW STATE: 'OFFICE' or 'KERNEL'
  const [currentView, setCurrentView] = useState('OFFICE');

  // Destructure state
  const { 
    status, logs, currentHourProgress, targetKPI, 
    quotaMet, buttonIntegrity, jobSecurity, cliffFace, 
    ramSlots, gameTime, strikes 
  } = gameState;

  // Helper: Snaps time to nearest 15 minutes
  const formatTime = (val) => {
    const totalMinutes = Math.floor(val);
    const snappedMinutes = Math.floor(totalMinutes / 15) * 15;
    
    const h = Math.floor(snappedMinutes / 60);
    const m = snappedMinutes % 60;
    
    // Format 9:0 -> 09:00
    return `${h < 10 ? '0' : ''}${h}:${m < 10 ? '0' : ''}${m}`;
  };

  const getButtonColor = () => {
      if (quotaMet) return '#ffff00'; 
      if (buttonIntegrity <= 0) return '#333'; 
      return '#33ff00'; 
  };


  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" hidden />
      
      {currentView === 'OFFICE' ? (
        // === OFFICE VIEW ===
        <View style={styles.page}>
            
            {/* TOP SECTION: CLIFF + CLOCK */}
            <View style={styles.topSection}>
                <View style={{alignItems: 'center'}}>
                    <Text style={{fontSize: 60}}>{cliffFace}</Text>
                    <Text style={styles.headerText}>SEC: {Math.floor(jobSecurity)}%</Text>
                    
                    {/* JIGGLER BADGE */}
                    {ramSlots && ramSlots.some(s => s && s.type === 'STEALTH') && (
                        <Text style={{color: '#00ffff', fontSize: 10, fontFamily: 'monospace'}}>
                            [ JIGGLER ACTIVE ]
                        </Text>
                    )}
                </View>

                <View style={{alignItems: 'flex-end'}}>
                    <Text style={{color: '#fff', fontSize: 30, fontFamily: 'monospace'}}>
                        {formatTime(gameTime)}
                    </Text>
                    <Text style={{color: strikes > 0 ? 'red' : '#555', fontFamily: 'monospace'}}>
                        STRIKES: {strikes}/3
                    </Text>
                </View>
            </View>

            {/* QUOTA SECTION */}
            <View style={styles.deadlineSection}>
                <Text style={styles.label}>HOURLY TARGET</Text>
                <Text style={styles.valueWhite}>{Math.floor(currentHourProgress)} / {targetKPI}</Text>
                {quotaMet && <Text style={[styles.labelSmall, {color:'#ffff00'}]}>BUSY WORK MODE</Text>}
            </View>

            {/* BUTTON SECTION */}
            <View style={styles.workSection}>
                <TouchableOpacity 
                    style={[styles.bigButton, { backgroundColor: getButtonColor() }]}
                    onPress={actions.manualClick}
                    activeOpacity={0.7}
                >
                    <Text style={styles.buttonText}>
                        {status === 'IDLE' ? "INIT" : 
                         quotaMet ? "LOOK BUSY" : "PRESS"}
                    </Text>
                </TouchableOpacity>
                <Text style={styles.subText}>INT: {Math.floor(buttonIntegrity)}%</Text>
                {quotaMet && (
                    <Text style={{color: 'red', fontSize: 10, fontFamily: 'monospace', marginTop: 5}}>
                        WASTING INTEGRITY...
                    </Text>
                )}
            </View>

            {/* LOGS SECTION */}
            <View style={styles.logSection}>
                {logs.map((log, index) => <Text key={index} style={styles.logText}>{log}</Text>)}
                
                <TouchableOpacity onPress={() => setCurrentView('KERNEL')} style={styles.navButton}>
                    <Text style={styles.navText}>OPEN TERMINAL {">"}</Text>
                </TouchableOpacity>
            </View>
        </View>
      ) : (
        // === KERNEL VIEW ===
        <View style={styles.page}>
            <Kernel gameState={gameState} actions={actions} />
            
            <TouchableOpacity onPress={() => setCurrentView('OFFICE')} style={styles.navButton}>
                <Text style={styles.navText}>{"<"} RETURN TO DESK</Text>
            </TouchableOpacity>
        </View>
      )}

    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20, paddingTop: 40 },
  page: { flex: 1, justifyContent: 'space-between' },
  topSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 120, width: '100%' },
  deadlineSection: { alignItems: 'center', padding: 20, borderWidth: 1, borderColor: '#333', borderRadius: 10, backgroundColor: '#111' },
  workSection: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  logSection: { height: 120, justifyContent: 'flex-end' },
  
  bigButton: { width: 220, height: 220, borderRadius: 110, borderWidth: 4, borderColor: '#fff', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  buttonText: { fontSize: 30, fontWeight: 'bold', color: '#fff', fontFamily: 'monospace' },
  
  label: { color: '#fff', fontFamily: 'monospace', marginTop: 10 },
  labelSmall: { color: '#555', fontFamily: 'monospace', fontSize: 10 },
  subText: { color: '#888', fontFamily: 'monospace', fontSize: 12, marginTop: 5 },
  logText: { color: '#33ff00', fontFamily: 'monospace', fontSize: 10 },
  headerText: { color: '#00ffff', fontFamily: 'monospace', fontSize: 20 },
  valueWhite: { color: '#ffffff', fontSize: 40, fontWeight: 'bold', fontFamily: 'monospace' },
  
  // Nav Button Styles
  navButton: { marginTop: 10, padding: 10, backgroundColor: '#111', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#333' },
  navText: { color: '#00ffff', fontFamily: 'monospace', fontWeight: 'bold' }
});