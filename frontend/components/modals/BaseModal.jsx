import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import styles from '@/constants/styles';

export function BaseModal({ visible, title, closeLabel = "Close", children, onClose }) {
  return (
    <Modal
      statusBarTranslucent={true}
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modal.centeredView}>
        <View style={styles.modal.container}>
          {title && <Text style={styles.modal.title}>{title}</Text>}
          {children}          
          <Pressable style={[styles.modal.button, styles.modal.buttonClose]} onPress={onClose}>
            <Text style={styles.modal.textStyle}>{closeLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

