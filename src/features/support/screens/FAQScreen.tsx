import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { ContentCard } from '../../../shared/components/ContentCard';
import { SectionHeading, SectionText, PageTitle } from '../../../shared/components/Typography';

export const FAQScreen: React.FC = () => {
    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            {/* Main Content Area */}
            <View style={styles.content}>
                <PageTitle style={styles.titleOverride}>FAQ</PageTitle>

                {/* FAQ Card using reusable component */}
                <ContentCard>
                    <ScrollView
                        showsVerticalScrollIndicator={true}
                        indicatorStyle="black"
                        contentContainerStyle={styles.cardScrollContent}
                    >
                        <SectionHeading>What's all that about?</SectionHeading>
                        <SectionText>
                            This web page represents our Terms of Use and Sale ("Agreement")
                            regarding our website, located at TermsFeed.com, and the tools we
                            provide you (the "Website" or the "Service"). It was last posted on 13
                            September 2012. The terms, "we" and "our" as used in this Agreement
                            refer to TermsFeed.{"\n"}
                            We may amend this Agreement at any time by posting the amended terms on
                            our Website. We may or may not post notices on the homepage of our Website
                            when such changes occur.
                        </SectionText>

                        <SectionHeading>How can i win the prizes?</SectionHeading>
                        <SectionText>
                            TermsFeed grants you a non-exclusive, non-transferable, revocable license to
                            access and use our Website in order for you to make purchases of electronic
                            documents and related services through our Website, strictly in accordance with
                            our Legal Terms.{"\n"}
                            Copyrights and Trademarks{"\n"}
                            Unless otherwise noted, all materials including without limitation, logos, brand...
                        </SectionText>
                    </ScrollView>
                </ContentCard>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: scale(20),
        paddingTop: verticalScale(100),
    },
    titleOverride: {
        fontSize: scale(36), // Keeping design specific size
        letterSpacing: 2,
        marginBottom: verticalScale(40),
    },
    cardScrollContent: {
        paddingBottom: verticalScale(20),
    },
});
