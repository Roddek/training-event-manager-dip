import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

const modalStyles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#ffffff',
    margin: 20,
    width: '90%',
    maxWidth: 420,
    borderRadius: 20,
    padding: 35,
    alignItems: 'stretch',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  button: {
    borderRadius: 20,
    marginTop: 15,
    padding: 10,
    elevation: 2,
  },
  buttonClose: {
    backgroundColor: '#2196F3',
  },
  textStyle: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  title: {
    marginBottom: 15,
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export function BaseModal({ visible, title, closeLabel = "Close", children, onClose }) {
  return (
    <Modal
      statusBarTranslucent={true}
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={modalStyles.centeredView}>
        <View style={modalStyles.container}>
          {title && <Text style={modalStyles.title}>{title}</Text>}
          {children}          
          <Pressable style={[modalStyles.button, modalStyles.buttonClose]} onPress={onClose}>
            <Text style={modalStyles.textStyle}>{closeLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

