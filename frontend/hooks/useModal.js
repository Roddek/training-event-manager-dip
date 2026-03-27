import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    margin: 20,
    width: '90%',
    maxWidth: 420,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'stretch',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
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
  modalText: {
    marginBottom: 15,
    textAlign: 'center',
  },
});

export function useModal(initialVisible = false, onClose = () => {}) {
  const [showPopup, setShowPopup] = useState(initialVisible);

  const openModal = () => setShowPopup(true);
  const closeModal = (componentOnClose) => {
    if(componentOnClose){
      componentOnClose();
    }
    setShowPopup(false);
  };

  const ModalComponent = ({ title, closeLabel, children, onClose: modalOnClose }) => (
    <Modal
      // makes the keyboard overlap the content
      statusBarTranslucent={true}
      animationType="slide"
      transparent
      visible={showPopup}
      onRequestClose={() => {
        closeModal(modalOnClose);
      }}>
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
            <Text style={styles.modalText}>{title}</Text>
            {children}
            <Pressable style={[styles.button, styles.buttonClose]} onPress={() => closeModal(modalOnClose)}>
                <Text style={styles.textStyle}>{closeLabel}</Text>
            </Pressable>
        </View>
      </View>
    </Modal>
  );

  return {
    showPopup,
    setShowPopup,
    openModal,
    closeModal,
    ModalComponent,
  };
}
