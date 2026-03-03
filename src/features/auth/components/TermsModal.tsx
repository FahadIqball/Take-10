import React from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { SectionHeading, SectionText } from '../../../shared/components/Typography';

interface TermsModalProps {
    visible: boolean;
    onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ visible, onClose }) => {
    return (
        <Modal
            animationType="fade"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    <Text style={styles.title}>Terms And Conditions</Text>

                    <ScrollView
                        style={styles.scrollArea}
                        showsVerticalScrollIndicator={true}
                        indicatorStyle="black"
                    >
                        <SectionHeading style={styles.sectionTitle}>Terms of Use</SectionHeading>
                        <SectionText style={styles.contentText}>
                            This web page represents our Terms of Use and Sale ("Agreement")
                            regarding our website, located at TermsFeed.com, and the tools we
                            provide you (the "Website" or the "Service"). It was last posted on 13
                            September 2012. The terms, "we" and "our" as used in this Agreement
                            refer to TermsFeed.{"\n"}{"\n"}
                            INCLUDING LOSS, DAMAGE, OR WARRANTY. TERMSFEED AND THEIR
                            RESPECTIVE AFFILIATES MAKE NO REPRESENTATIONS OR WARRANTIES OF ANY KIND...
                            {"\n"}{"\n"}
                            Add more terms here as needed to fill the scrollable space in your production app.
                        </SectionText>
                    </ScrollView>

                    <PrimaryButton
                        title="I Agree"
                        onPress={onClose}
                        style={styles.agreeButton}
                    />
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: scale(20),
    },
    modalContainer: {
        width: '100%',
        backgroundColor: '#FFF',
        borderRadius: scale(25),
        padding: scale(25),
        alignItems: 'center',
        maxHeight: '80%',
    },
    title: {
        fontSize: scale(24),
        fontWeight: '900',
        color: '#666',
        marginBottom: verticalScale(20),
        textAlign: 'center',
    },
    scrollArea: {
        width: '100%',
        marginBottom: verticalScale(20),
    },
    sectionTitle: {
        fontSize: scale(18),
        color: '#8E9AAF',
    },
    contentText: {
        fontSize: scale(14),
        fontWeight: '700',
    },
    agreeButton: {
        width: '90%',
        backgroundColor: '#26D46C',
        marginHorizontal: 0,
        marginTop: 0,
    },
});

