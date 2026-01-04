import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal, Pressable } from 'react-native';
import { PROGRAMS } from '../data/Registry'; // Import Programs to map them
   
export default function Kernel({ gameState, actions }) {
  const [inputText, setInputText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(null);

  const handleSubmit = () => {
    if (inputText.trim() === '') return;
    actions.runCommand(inputText);
    setInputText('');
  };

  const handleSlotPress = (index) => {
      if (gameState.ramSlots[index] === null) {
          // Open Library if empty
          setSelectedSlotIndex(index);
          setModalVisible(true);
      }
  };

  const handleInstall = (programId) => {
      actions.installProgram(programId, selectedSlotIndex);
      setModalVisible(false);
  };

  // Calculate total passive power for display
  const totalPassive = gameState.ramSlots.reduce((acc, slot) => {
      return acc + (slot?.stats?.passive || 0);
  }, 0);

  // Filter out programs that are already mounted in RAM
  const getAvailablePrograms = () => {
      // Get list of IDs currently in RAM
      const mountedIds = gameState.ramSlots
          .filter(slot => slot !== null)
          .map(slot => slot.id);      
      // Return owned items that are NOT in that list
      return gameState.ownedItems.filter(id => !mountedIds.includes(id));
  };

  const availableItems = getAvailablePrograms();
  // Helper to show Auth Overlay
  const isAuthLocked = gameState.authRequest !== null;

 return (
    <View style={styles.container}>
      <Text style={styles.header}>KERNEL ACCESS_V.2</Text>
      <Text style={styles.subHeader}>AVAILABLE SURPLUS: ${gameState.surplus}</Text>
      <Text style={styles.statText}>SYSTEM LOAD: {totalPassive} CLICKS/SEC</Text>

      {/* RAM MONITOR */}
      <View style={styles.ramContainer}>
          {gameState.ramSlots.map((slot, index) => (
              <TouchableOpacity 
                key={index} 
                style={[styles.ramSlot, slot ? styles.slotFilled : styles.slotEmpty]}
                onPress={() => handleSlotPress(index)}
                onLongPress={() => actions.uninstallProgram(index)} // HOLD TO EJECT
                delayLongPress={1000} // 1 second hold
              >
                  <Text style={styles.slotText}>{slot ? slot.name : "EMPTY"}</Text>
                  {slot && <Text style={styles.slotSub}>{slot.type}</Text>}
              </TouchableOpacity>
          ))}
      </View>

      {/* TERMINAL */}
      <View style={styles.terminalWindow}>
        <ScrollView>
            {gameState.logs.map((log, i) => (
                <Text key={i} style={styles.logText}>{log}</Text>
            ))}
        </ScrollView>
      </View>

      {/* AUTH ALERT OVERLAY */}
      {isAuthLocked ? (
          <View style={styles.authBox}>
              <Text style={styles.authTitle}>AUTHENTICATION REQUIRED</Text>
              <Text style={styles.authCode}>CODE: {gameState.authRequest}</Text>
              <Text style={styles.authSub}>TYPE CODE BELOW TO VERIFY</Text>
          </View>
      ) : null}

      <View style={[styles.inputRow, isAuthLocked && {borderColor: 'red'}]}>
        <Text style={[styles.prompt, isAuthLocked && {color: 'red'}]}>
            {isAuthLocked ? "AUTH >" : ">"}
        </Text>
        <TextInput
            style={[styles.input, isAuthLocked && {color: 'red'}]}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSubmit}
            placeholder={isAuthLocked ? "ENTER AUTH CODE..." : "ENTER COMMAND..."}
            placeholderTextColor="#555"
            autoCapitalize="none"
            autoCorrect={false} 
        />
        <TouchableOpacity onPress={handleSubmit} style={[styles.enterBtn, isAuthLocked && {borderColor: 'red'}]}>
            <Text style={[styles.enterText, isAuthLocked && {color: 'red'}]}>EXE</Text>
        </TouchableOpacity>
      </View>

      {/* LIBRARY MODAL */}
      <Modal visible={modalVisible} transparent={true} animationType="slide">
          <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                  <Text style={styles.modalHeader}>SELECT PROGRAM</Text>
                  
                  {availableItems.length === 0 ? (
                    <Text style={styles.modalText}>NO AVAILABLE LICENSES.</Text>
                ) : (
                    availableItems.map(id => {
                        const prog = Object.values(PROGRAMS).find(p => p.id === id);
                        return (
                            <TouchableOpacity key={id} style={styles.modalItem} onPress={() => handleInstall(id)}>
                                <Text style={styles.modalItemText}>{prog.name}</Text>
                                <Text style={styles.modalItemSub}>{prog.desc}</Text>
                            </TouchableOpacity>
                        );
                    })
                )}

                  <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                      <Text style={styles.closeText}>CANCEL</Text>
                  </TouchableOpacity>
              </View>
          </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 20 },
  header: { color: '#00ffff', fontFamily: 'monospace', fontSize: 20, marginBottom: 5, textAlign: 'center' },
  subHeader: { color: '#00ffff', fontFamily: 'monospace', fontSize: 14, marginBottom: 20, textAlign: 'center' },
  statText: { color: '#888', fontFamily: 'monospace', fontSize: 10, textAlign: 'center', marginBottom: 20 },
  
  ramContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  ramSlot: { width: '30%', height: 60, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  slotEmpty: { borderColor: '#333', borderStyle: 'dashed' },
  slotFilled: { borderColor: '#33ff00', backgroundColor: '#002200' },
  slotText: { color: '#fff', fontSize: 10, fontFamily: 'monospace' },
  slotSub: { color: '#33ff00', fontSize: 8, fontFamily: 'monospace' },

  terminalWindow: { flex: 1, borderWidth: 1, borderColor: '#333', padding: 10, marginBottom: 20 },
  logText: { color: '#33ff00', fontFamily: 'monospace', fontSize: 12, marginBottom: 4 },
  
  inputRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#33ff00', paddingBottom: 5 },
  prompt: { color: '#33ff00', fontSize: 18, marginRight: 10, fontFamily: 'monospace' },
  input: { flex: 1, color: '#33ff00', fontFamily: 'monospace', fontSize: 16 },
  enterBtn: { padding: 5, backgroundColor: '#111', borderWidth: 1, borderColor: '#33ff00' },
  enterText: { color: '#33ff00', fontFamily: 'monospace', fontSize: 12 },

  // MODAL STYLES
  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.8)' },
  modalContent: { width: '80%', backgroundColor: '#111', borderWidth: 1, borderColor: '#00ffff', padding: 20 },
  modalHeader: { color: '#00ffff', fontFamily: 'monospace', fontSize: 18, marginBottom: 15, textAlign: 'center' },
  modalText: { color: '#666', fontFamily: 'monospace', textAlign: 'center', marginBottom: 20 },
  modalItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#333', marginBottom: 5 },
  modalItemText: { color: '#fff', fontFamily: 'monospace', fontSize: 14 },
  modalItemSub: { color: '#888', fontFamily: 'monospace', fontSize: 10 },
  closeBtn: { marginTop: 15, alignItems: 'center', padding: 10, backgroundColor: '#333' },
  closeText: { color: '#fff', fontFamily: 'monospace' },

  authBox: { 
      backgroundColor: '#220000', 
      borderWidth: 1, 
      borderColor: 'red', 
      padding: 10, 
      marginBottom: 10,
      alignItems: 'center' 
  },
  authTitle: { color: 'red', fontWeight: 'bold', fontFamily: 'monospace', fontSize: 16, marginBottom: 5 },
  authCode: { color: '#fff', fontWeight: 'bold', fontFamily: 'monospace', fontSize: 24, letterSpacing: 2 },
  authSub: { color: '#ff5555', fontFamily: 'monospace', fontSize: 10 },
});