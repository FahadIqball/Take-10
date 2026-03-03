export type RootStackParamList = {
    Login: undefined;
    SignUp: undefined;
    Help: undefined;
    ResetPassword: undefined;
    FAQ: undefined;
    Troubleshooting: undefined;
    Feedback: undefined;
    FeedbackSuccess: undefined;
    Loading: undefined;
    PhoneVerification: undefined;
    OTPVerification: { phoneNumber: string };
    Chat: undefined;
    MainApp: undefined;
    AdminApp: undefined;
    Messages: undefined;
    DirectChat: { otherUserId: string, otherUserName: string };
    UserSearch: undefined;
    Friends: undefined;
    CreateGroup: undefined;
    GroupChat: { groupId: string, groupName: string };
    GroupDetails: { groupId: string };
    PrivacySettings: undefined;
    Feed: undefined;
    PostDetail: { post: any };
    MediaViewer: { post: any };
    CreatePost: undefined;
};

