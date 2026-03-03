# 🚀 Take$10 - Next Gen Social Connectivity

Take$10 is a premium, high-performance social networking application built with **React Native** and **TypeScript**. It combines a sleek, modern UI with powerful interactive features to provide a seamless social experience.

---

## 🛠️ Developer Overview

### 🏗️ Project Architecture

The project follows a **Feature-Based Architecture** to ensure modularity and scalability. Each core domain is self-contained within the `src/features` directory:

- `features/feed`: Handles social posts, reactions, and threaded comments.
- `features/messages`: Manages direct, group, and support chat functionalities.
- `features/home`: Dashboard and global navigation components.
- `features/auth`: Authentication flows (Login, Sign-up, Google Integration).

### 🔔 Messaging & Notifications System

The notification engine is a robust hybrid implementation combining **Firebase Cloud Messaging (FCM)** and **Notifee**:

- **Transport**: FCM is used as the global transport layer for remote push events.
- **Visuals**: Notifee handles rich local display, allowing for advanced Android channels with high importance.
- **In-Notification Actions**:
  - **Quick Reply**: Users can reply to messages directly from the notification shade without opening the app. This is handled via `notifee.onBackgroundEvent` and a dynamic `handleReply` logic.
  - **Safe Navigation**: Notification tapping triggers a `handleNotificationNavigation` function that uses a retry-loop to wait for the `NavigationContainer` to be ready before performing deep links.
- **Smart Logic**: Local notifications are programmatically silenced if the user is already actively viewing the conversation that triggered the notification.

### 💬 Real-time Infrastructure

- **Message Sync**: Powered by **Firebase Realtime Database** for sub-second synchronization and offline-first capabilities.
- **Role-Based Access**: The app distinguishes between `user` and `admin` roles, with synchronization logic to maintain consistent public profiles across the database.

### 🎭 Animation & Interactivity

- **Facebook-Style Reactions**: Built using the React Native `Animated` API. The reaction bar uses a combination of long-press detection (`onLongPress`) and timed animations to provide a smooth, tactile experience.
- **High-Performance Audio**: Voice notes are handled via a custom **Nitro Sound** implementation, ensuring low-latency recording and playback compared to standard React Native bridge solutions.

---

## ✨ Key Features

### 📱 Advanced Social Feed

- **Dynamic Post Creation**: Full-featured post composer with media attachments, location, and platform toggles.
- **Interactive Reactions**: Facebook-style long-press reactions (Love, Care, Haha, Wow, Sad, Angry).
- **Threaded Comments**: Clean, nested comment system with visual connectors and user badges.
- **Story Highlights**: Immersive horizontally scrolling stories with seen/unseen states.

### 💬 Real-time Messaging

- **Direct & Group Chats**: Seamless communication with real-time status updates.
- **Voice Notes**: High-fidelity audio recording and playback with visualized progress.
- **Media Sharing**: Effortless image and video sharing within conversations.

### 🎨 Premium UI/UX

- **Glassmorphism Design**: Modern, translucent UI elements for a state-of-the-art feel.
- **Micro-Animations**: Subtle transitions and interactive feedback for enhanced engagement.
- **Responsive Layouts**: Utility-driven scaling (`scale`, `verticalScale`) ensuring UI consistency from small phones to large tablets.

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- Android Studio / Xcode
- React Native CLI

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/TakeSio.git
   cd TakeSio
   ```

2. **Set up environment variables**
   Create a `.env` file in the root directory based on the provided examples.

3. **Configure Firebase (Optional)**

   - Place your `google-services.json` in `android/app/`
   - Place your `GoogleService-Info.plist` in `ios/`

4. **Install dependencies**

   ```bash
   npm install
   ```

5. **Run the application**
   ```bash
   npm run android # For Android
   npm run ios     # For iOS
   ```

---

## 🤝 Contribution

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

---

<p align="center">Made by <b>Fahad Iqbal</b></p>
