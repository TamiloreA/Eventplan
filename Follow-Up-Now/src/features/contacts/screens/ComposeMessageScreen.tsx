import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Modal, Alert, ActivityIndicator } from 'react-native';
import { X, Send } from 'lucide-react-native';
import { messageApi, emailApi, EmailConnection } from '@/features/more/api/emailApi';

type ContactItem = {
    id?: string;
    name: string;
    email?: string;
};

interface MessageComposerModalProps {
  visible: boolean;
  onClose: () => void;
  initialContacts: ContactItem[];
  onMessageSent?: () => void;
}

export default function MessageComposerModal({ visible, onClose, initialContacts, onMessageSent }: MessageComposerModalProps) {
  const [subject, setSubject] = useState('Following up');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [emailConnections, setEmailConnections] = useState<EmailConnection[]>([]);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);
  const [isLoadingConnections, setIsLoadingConnections] = useState(false);

  // Load email connections when modal opens
  useEffect(() => {
    if (visible) {
      setMessage('');
      setSubject('Following up');
      loadEmailConnections();
    }
  }, [visible]);

  const loadEmailConnections = async () => {
    setIsLoadingConnections(true);
    try {
      const response = await emailApi.getConnections();
      const connections = response.data?.connections || [];
      setEmailConnections(connections);
      if (connections.length > 0) {
        setSelectedConnectionId(connections[0]._id);
      }
    } catch (error) {
      console.error('Failed to load email connections:', error);
    } finally {
      setIsLoadingConnections(false);
    }
  };

  const handleSend = async () => {
    // Validate
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    if (!selectedConnectionId) {
      Alert.alert('No Email Connected', 'Please connect an email account first in Settings > Email Integration');
      return;
    }

    const contact = initialContacts[0];
    if (!contact?.id) {
      Alert.alert('Error', 'No contact selected');
      return;
    }

    if (!contact.email) {
      Alert.alert('Error', 'This contact has no email address');
      return;
    }

    setIsSending(true);
    try {
      await messageApi.send({
        contactId: contact.id,
        emailConnectionId: selectedConnectionId,
        subject: subject.trim() || 'Following up',
        body: message.trim(),
      });

      Alert.alert('Success', `Follow-up sent to ${contact.name}!`, [
        { text: 'OK', onPress: () => {
          onClose();
          onMessageSent?.();
        }}
      ]);
    } catch (error: any) {
      console.error('Failed to send message:', error);
      Alert.alert(
        'Failed to Send',
        error.message || 'Could not send the follow-up. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const selectedConnection = emailConnections.find(c => c._id === selectedConnectionId);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
        <View style={styles.container}>
        
        {/* Header */}
        <View style={styles.header}>
            <View style={styles.placeholderLeft} />
            <Text style={styles.headerTitle}>Follow-up</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton} disabled={isSending}>
              <X color="#000" size={24} />
            </TouchableOpacity>
        </View>

        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                
                {/* From Field */}
                <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>From:</Text>
                    {isLoadingConnections ? (
                      <ActivityIndicator size="small" color="#FFD700" />
                    ) : emailConnections.length > 0 ? (
                      <TouchableOpacity 
                        style={styles.fromSelector}
                        onPress={() => {
                          // For now, just show the selected email
                          // Could add a picker for multiple accounts
                        }}
                      >
                        <Text style={styles.fromEmail}>{selectedConnection?.email || 'Select email'}</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.noEmailText}>No email connected</Text>
                    )}
                </View>

                <View style={styles.divider} />

                {/* Recipients Field */}
                <View style={styles.toContainer}>
                    <Text style={styles.toLabel}>To:</Text>
                    <View style={styles.chipsContainer}>
                        {initialContacts.map((contact, index) => (
                            <View key={contact.id || index} style={styles.recipientChip}>
                                <Text style={styles.recipientName}>{contact.name}</Text>
                                {contact.email && (
                                  <Text style={styles.recipientEmail}>{contact.email}</Text>
                                )}
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Subject Field */}
                <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>Subject:</Text>
                    <TextInput
                        style={styles.subjectInput}
                        placeholder="Following up"
                        placeholderTextColor="#9CA3AF"
                        value={subject}
                        onChangeText={setSubject}
                    />
                </View>

                <View style={styles.divider} />

                {/* Message Input */}
                <TextInput
                    style={styles.messageInput}
                    multiline
                    placeholder="Type your follow-up message..."
                    placeholderTextColor="#9CA3AF"
                    value={message}
                    onChangeText={setMessage}
                    textAlignVertical="top"
                    autoFocus={true}
                    editable={!isSending}
                />
                
            </ScrollView>

            {/* Floating Send Button */}
            <View style={styles.footer}>
                <TouchableOpacity 
                  style={[styles.sendButton, isSending && styles.sendButtonDisabled]} 
                  onPress={handleSend}
                  disabled={isSending || !selectedConnectionId}
                >
                    {isSending ? (
                      <ActivityIndicator size="small" color="#000" />
                    ) : (
                      <Send color="#000" size={24} />
                    )}
                </TouchableOpacity>
            </View>

        </KeyboardAvoidingView>
        </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  placeholderLeft: {
    width: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  closeButton: {
    padding: 4,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  fieldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 16,
    color: '#9CA3AF',
    marginRight: 12,
    width: 60,
  },
  fromSelector: {
    flex: 1,
  },
  fromEmail: {
    fontSize: 16,
    color: '#111827',
  },
  noEmailText: {
    fontSize: 14,
    color: '#EF4444',
  },
  toContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  toLabel: {
    fontSize: 16,
    color: '#9CA3AF',
    marginRight: 12,
    marginTop: 6,
    width: 60,
  },
  chipsContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  recipientChip: {
    backgroundColor: '#FFD7100D', 
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  recipientName: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
  },
  recipientEmail: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  subjectInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 12,
  },
  messageInput: {
    fontSize: 16,
    color: '#111827',
    lineHeight: 24,
    minHeight: 120,
    paddingTop: 0,
  },
  footer: {
    padding: 16,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  sendButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 10,
  },
  sendButtonDisabled: {
    backgroundColor: '#E5E7EB',
  },
});
