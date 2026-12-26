# 🐾 PetCare+

**PetCare+** is a mobile application built with React Native and Expo to help users manage their pets and organize their daily care activities in one place.

The application provides tools for managing pet profiles, scheduling care activities, tracking care history, and receiving reminders.

## ✨ Key Features

### Core Features

- **Authentication** — User registration, login, and session management.
- **Pet Management** — Add, view, edit, and delete pet profiles.
- **Schedule Management** — Create, edit, and manage pet care schedules, including recurring schedules.
- **Care History** — View completed care activities.
- **Reminders & Notifications** — Set reminder preferences and receive local and push notifications.

### Supporting Features

- **Pet Explorer** — Explore cat and dog information.
- **Camera** — Capture and save photos.
- **Location** — Access device location with user permission.
- **Dark Mode** — Switch between light and dark appearance.
- **Notification Inbox** — View notifications in the application.

## 🛠️ Tech Stack

| Category        | Technologies                                       |
| --------------- | -------------------------------------------------- |
| Framework       | React Native, Expo                                 |
| Language        | TypeScript                                         |
| Navigation      | Expo Router                                        |
| Backend         | Supabase                                           |
| Authentication  | Supabase Auth, Expo Secure Store                   |
| Local Storage   | AsyncStorage                                       |
| Notifications   | Expo Notifications, Expo Push Notification Service |
| Device Features | Expo Camera, Image Picker, Media Library, Location |
| External API    | TheCatAPI, TheDogAPI                               |
| Version Control | Git, GitHub                                        |

## 📁 Project Structure

```text
PetCare/
├── assets/                  # Images, icons, and static assets
├── src/
│   ├── app/                 # Application screens and routes
│   ├── components/          # Reusable UI components
│   ├── context/             # Application context and state
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # External service configurations
│   ├── services/             # Application service logic
│   ├── types/                # TypeScript definitions
│   └── utils/                # Utility functions
├── supabase/
│   └── migrations/           # Database migrations
├── app.json
├── eas.json
├── package.json
├── USER_GUIDE.md
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Before running the application, make sure you have:

- Node.js and npm installed.
- Git installed.
- Expo-compatible development environment.
- Android device or emulator for Android testing.

### 1. Clone the Repository

```bash
git clone https://github.com/lifiaa/Prak.Mobile-G.git
cd Prak.Mobile-G
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root and provide the required Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Use the credentials from your own Supabase project. Do not commit private credentials or service-role keys to the repository.

### 4. Configure Firebase (Android)

For Android push notification configuration:

1. Obtain the Firebase configuration file `google-services.json` from your Firebase project.
2. Place the file in the project root directory.
3. Make sure the Firebase Android package matches the application configuration.

Do not upload private configuration files or credentials to a public repository.

### 5. Configure Supabase Database

Make sure the required Supabase tables, policies, Storage configuration, and Edge Functions are available in your project.

The repository includes a database migration:

```text
supabase/migrations/202612210001_add_reminder_offset_minutes.sql
```

Apply the migration to the corresponding Supabase database when setting up a fresh environment.

## ▶️ Running the Application

Start the Expo development server:

```bash
npx expo start
```

Run on Android:

```bash
npm run android
```

Run on Web:

```bash
npm run web
```

## 🧪 Code Quality

Run the project lint command:

```bash
npm run lint
```

## 📝 Notes

- The application uses Supabase for authentication and backend data management.
- Native authentication session storage uses Expo Secure Store.
- Dark Mode preferences are stored locally using AsyncStorage.
- Push notification functionality requires the appropriate Expo and Firebase configuration.
- Some device features, including camera, location, and push notifications, may require a physical device for complete testing.

## 📖 User Documentation

For detailed instructions on navigating the application and using its features, see [`USER_GUIDE.md`](./USER_GUIDE.md).

## 👥 Project

Developed as part of a Mobile Programming course project.

**Repository:** [PetCare+ on GitHub](https://github.com/lifiaa/Prak.Mobile-G)
